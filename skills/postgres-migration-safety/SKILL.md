---
name: postgres-migration-safety
description: Review PostgreSQL migrations for locks, rewrites, compatibility, data loss, rollout sequencing, and tested recovery before deployment.
---

# PostgreSQL Migration Safety

## Workflow

1. Detect PostgreSQL version, table size, traffic pattern, replication, ORM behavior, and deployment order.
2. Classify each statement by lock level, table rewrite risk, duration, reversibility, and application compatibility.
3. Prefer expand-migrate-contract: add compatible shape, backfill in bounded idempotent batches, deploy dual-compatible code, validate, then remove old shape later.
4. Set and justify `lock_timeout` and `statement_timeout`; never leave a migration waiting indefinitely behind production traffic.
5. For constraints, consider staged validation where supported. For indexes, evaluate concurrent creation and cleanup of invalid indexes.
6. Make backfills resumable with checkpoints and deterministic keys. Monitor rows processed, lag, errors, and load.
7. Test forward migration, old/new app compatibility, interruption, resume, and restore/forward-fix path.

## Hard gates

Block destructive column/table/type changes without verified backup/restore, explicit data-retention decision, impact preview, and human approval. Rollback SQL is not enough when data is destroyed.