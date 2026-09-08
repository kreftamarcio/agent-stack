## What

Three fixes to `src/core/circuit-breaker.ts`, each backed by a fast-check property (`tests/unit/circuit-breaker.properties.test.ts`, 10 000 runs, fixed seed):

1. **Observable open→closed transitions.** `reset()` previously wrote `this.state = 'closed'` directly from any state, so a live open→closed flip fired no `onReset` callback. `reset()` now routes through `transitionTo` with an explicit `'manual'` cause. `onReset`'s signature is extended to `(context: { cause: ResetCause }) => void` so manual resets (`'manual'`) are distinguishable from automatic probe-success recovery (`'recovery'`).

2. **All half-open probe failures recorded.** In half-open, `recordFailure()` pushed a failure timestamp only when `halfOpenAttempts` reached `halfOpenMaxAttempts`. Earlier probe failures were absent from `failures`/`snapshot()`. It now records every probe failure timestamp; the reopen threshold is unchanged.

3. **Injectable clock.** `CircuitBreakerConfig` gains an optional `clock?: () => number` (default `Date.now`). All five internal `Date.now()` calls replaced with `this.clock()`, making time-dependent transitions deterministic under test without relying on real timers.

New export: `ResetCause = 'recovery' | 'manual'`.

## Why

A manual `reset()` on a live open breaker produced a state change with no observable telemetry — a monitoring consumer paging on `onReset` would miss the recovery. Probe failures with `halfOpenMaxAttempts > 1` were also invisible in the failure window, causing `snapshot()` to under-report failures during a half-open period. The injectable clock removes the need for real timers or sleeps in property-based tests.

## Verification

`tests/unit/circuit-breaker.properties.test.ts` defines two properties:

- **Property A**: the breaker must never move from `'open'` to `'closed'` without `onReset` firing. Without fix 1, fast-check finds the shrunk counterexample `[failure, failure, reset, advance]` and the property fails.
- **Property B**: every `recordFailure()` call in half-open must be reflected in `snapshot().failuresInWindow` or trigger a transition. Without fix 2, fast-check finds `[failure, failure, advance, failure]` (a non-final probe failure leaves no trace) and the property fails.

Both properties pass at 10 000 runs after the fix (`task3-green.log`).

The existing 17 tests in `tests/unit/circuit-breaker.test.ts` (including `"honours halfOpenMaxAttempts above 1"` and the `onReset`-once callback test) are unaffected. Consensus (16), DAG (9), and agent-abort (2) suites are also unaffected.
