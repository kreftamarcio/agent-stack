## What

- `AbortSignal` propagated through all three provider adapters (`GroqProvider`, `OpenAIProvider`, `AnthropicProvider`) via an optional `signal?: AbortSignal` parameter on `complete()`.
- `ProviderRegistry` forwards `CompletionOptions.signal` to the selected adapter; `Agent` already passes its own signal into the registry. The full chain `Agent → ProviderRegistry → ProviderInstance` now carries the signal.
- Per-attempt signal composition (`src/providers/abort.ts`, `composeAbort`): one `AbortController` per attempt, a `setTimeout` for the adapter timeout, and the external signal forwarded via an `abort` listener. A `cleanup()` in `finally` clears the timer and removes the listener — no leak on a long-lived signal.
- Aborts from either source raise `ProviderAbortError` (`src/providers/errors.ts`) with `code: 'ABORTED'` and `retryable: false`. Every adapter's retry `catch` rethrows aborts immediately; they are never counted as transient faults.
- An already-aborted signal causes the adapter to throw before doing any work.
- Registry: three `as unknown as` casts removed; structural stand-ins (`GroqLike`, `OpenAILike`, `AnthropicLike`) replaced by type-only imports of the real provider classes — the `signal` parameter is now type-checked end to end.
- ADR-001 updated to reflect the implemented design, including noting that no CI job statically checks for untyped cancellations (the previous ADR version stated one existed). ADR-004 updated to reflect that typed imports replaced the structural stand-ins.

## Why

In-flight provider requests were not cancelled when the orchestrator ended a run early: the adapters accepted no signal, and each adapter's retry loop treated an internal timeout `AbortError` as a transient fault, producing up to `maxRetries + 1` background requests per cancelled call. This change eliminates those zombie requests and ensures a timed-out call costs exactly one HTTP request.

## Verification

`tests/unit/provider-abort.test.ts` stubs `globalThis.fetch` (no network) and asserts:

- An internal 100 ms timeout aborts exactly once and surfaces a non-retryable `ABORTED` error. Without this change, the test observes `maxRetries + 1` fetch calls and fails.
- An external signal aborts the call in under one second. Without this change, the call runs until the stub resolves (~3 s) and the test fails.

`tests/unit/agent-abort.test.ts` covers propagation and the pre-aborted signal path at the `Agent` layer.

The existing test suite (consensus, DAG, state-manager, circuit-breaker, orchestrator suites) is unaffected.
