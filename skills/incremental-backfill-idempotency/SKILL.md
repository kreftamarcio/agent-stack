---
name: incremental-backfill-idempotency
description: Build incremental loads and backfills that resume safely, tolerate duplicates and late changes, and produce repeatable results.
---

# Incremental Backfill Idempotency

## Workflow

1. Identify source change semantics: append-only, updated timestamp, monotonic cursor, CDC log, or snapshots.
2. Define a stable idempotency key and deterministic conflict policy. Never rely only on processing timestamp.
3. Separate event time from ingestion time. Set watermark and allowed-lateness policy from business evidence.
4. Store checkpoints only after durable output commit; checkpoint and data commit must not create gaps on crash.
5. Use bounded batches, deterministic ordering, retry budgets, and observable progress.
6. Make backfill ranges explicit and non-overlapping. Re-running the same range must converge to the same state.
7. Handle deletes/tombstones and retroactive corrections intentionally.
8. Reconcile source and destination by counts, sums, keys, and sampled hashes before publishing.

## Acceptance tests

Duplicate batch, crash before/after checkpoint, out-of-order events, late update, delete, empty batch, overlapping backfill, and full replay. Report `null` when source evidence cannot resolve a conflict; do not guess.