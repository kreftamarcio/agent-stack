## What

- `EpisodicStore.touch(id: string): boolean` implemented in `src/stores/episodic.ts`. The method updates `lastAccessed` to the current timestamp and returns `true` for a known episode, `false` for an unknown one — no importance change, no side effects beyond recency tracking.
- `tests/episodic-touch.test.ts` added: 3 unit tests covering unknown-id miss (returns `false`), known-id hit (returns `true`, `lastAccessed` updated), and importance unchanged after `touch`.

## Why

`src/index.ts` line 216 calls `this.episodic.touch?.(episodeId)` to reinforce the source episode of a promoted fact so it does not decay at the same rate as an unused episode. `touch` did not exist on `EpisodicStore`, causing `tsc --noEmit` to report `TS2339: Property 'touch' does not exist on type 'EpisodicStore'`. Recency-only reinforcement keeps the caller as the sole authority on importance.

## Verification

- `tsc --noEmit`: 1 error before, 0 after.
- `npm test`: 24 tests pass before; 27 pass after (24 existing + 3 new).
