---
name: incremental-backfill-idempotency
description: Build incremental loads and backfills that resume safely, tolerate duplicates and late changes, and produce repeatable results.
category: "Coding, DevOps & Infra"
---

# Incremental Backfill Idempotency

## Quando Usar (Triggers de Ativação)
- Use esta skill sempre que for necessário executar backfills incrementais de dados em lote, reprocessamento de partições históricas com garantia estrita de idempotência e zero duplicação.


## Guarantee first

State the source delivery guarantee, transformation behavior, sink commit semantics, and recovery boundary. Idempotency and exactly-once are different claims: exactly-once requires end-to-end support or a design that makes repeated effects converge.

## Workflow

1. Identify source change semantics: append-only, updated timestamp, monotonic cursor, CDC log, or snapshots.
2. Define a stable idempotency key and deterministic conflict policy. Never rely only on processing time.
3. Separate event time from ingestion time. Set watermark and allowed lateness from business evidence.
4. Coordinate output and progress state atomically when the platform supports it. Otherwise design a recoverable protocol, such as an idempotent sink plus replayable checkpoint, and document the crash windows.
5. Never advance a checkpoint before its corresponding output is durable. Advancing after output without atomic coordination is safe only when replay cannot duplicate or corrupt effects.
6. Use bounded batches, deterministic ordering, retry budgets, and observable progress.
7. Make backfill ranges explicit. Overlap may be acceptable only when the sink operation is idempotent and reconciliation proves convergence.
8. Handle deletes, tombstones, retroactive corrections, and source retention intentionally.
9. Reconcile source and destination by counts, sums, keys, and sampled or partition hashes before publication.

## Acceptance tests

Test duplicate delivery, crash before and after each commit boundary, out-of-order events, late update, delete, empty batch, overlapping backfill, checkpoint loss, and full replay. Report `null` when evidence cannot resolve a conflict; do not guess.
