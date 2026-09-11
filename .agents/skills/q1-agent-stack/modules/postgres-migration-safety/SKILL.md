---
name: postgres-migration-safety
description: Review PostgreSQL migrations for locks, rewrites, compatibility, data loss, rollout sequencing, and tested recovery before deployment.
category: "Data, ML & Research"
---

# PostgreSQL Migration Safety

## Quando Usar (Triggers de Ativação)
- Use esta skill sempre que for necessário validar a segurança de migrações DDL no PostgreSQL em produção, prevenindo locks de tabela exclusivos (ACCESS EXCLUSIVE) e downtime.


## Workflow

1. Detect PostgreSQL version, table size, traffic pattern, replication, ORM behavior, transaction wrapper, and application deployment order.
2. Classify every statement by lock mode, table rewrite risk, duration, reversibility, and old/new application compatibility using documentation for the detected version.
3. Prefer expand-migrate-contract: add compatible shape, backfill in bounded idempotent batches, deploy dual-compatible code, validate, then remove the old shape in a later release.
4. Set and justify `lock_timeout` and `statement_timeout`; never leave a migration waiting indefinitely behind production traffic.
5. Use staged constraint validation only where PostgreSQL supports it for that constraint and version. `NOT VALID` is not a generic option for all constraints.
6. Evaluate `CREATE INDEX CONCURRENTLY` when availability requires it. It cannot run inside a transaction block, performs additional work, can take longer, and a failed build can leave an invalid index requiring explicit cleanup.
7. Make backfills resumable with checkpoints and deterministic keys. Monitor rows processed, lag, errors, replication impact, and load.
8. Test forward migration, old/new app compatibility, interruption, resume, invalid-index cleanup, and restore or forward-fix path.

## Hard gates

Block destructive column, table, or type changes without verified backup and restore, explicit retention decision, impact preview, and human approval. Rollback SQL is not recovery when data has been destroyed.
