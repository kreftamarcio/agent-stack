---
name: zero-downtime-database-migration
title: "Zero-Downtime Database Migration: Expand and Contract with Idempotent Backfill"
description: "Expand-and-contract schema migration with idempotent batched backfill, dual-write synchronization, objective phase gates, and declared rollback. Use when: planning or executing zero-downtime database migrations, schema changes on live tables, column renames, type changes, table splits, or moving data between shapes. Enables: safe phased migrations with measurable gates, resumable backfills, parity verification before contract, and rollback per phase."
authType: api_key
tags: "[\"database-migration\",\"expand-and-contract\",\"backfill\",\"rollback\",\"zero-downtime\"]"
whenToUse: "Ao planejar, revisar ou auditar mudança de esquema de banco em projeto do usuário, ou ao propor skill que atenda a lacuna G3"
isPinned: false
category: "Data, ML & Research"
---

# Zero-Downtime Database Migration: Expand and Contract

## Quando Usar (Triggers de Ativação)
- Use esta skill sempre que for necessário executar migrações de banco de dados com zero-downtime utilizando a estratégia expand-and-contract, dual-write e backfill idempotente em lote.


## Overview

Changing a live database schema without downtime is not about a clever ALTER — it is about **sequencing**. The expand-and-contract methodology splits any destructive change into ordered, individually-reversible phases. Between expand and contract there is a **compatibility window** during which the database carries both the old and new structure, so no single deploy ever has to be atomic. Every phase transition is gated on a **measurable signal**, never on elapsed time. Every phase has a **declared rollback** action.

The lifecycle: **Expand → Dual-Write → Backfill → Read Switch → Contract**. At no point is the application unable to read or write what it needs.

## Key Concepts

### Compatibility Windows
- **Backward compatibility**: the newly deployed schema still works with the *previous* application version. This is what makes Expand safe to ship before any code change.
- **Forward compatibility**: the previous schema still works with the *new* application version. This lets you deploy new code while the old column is still present.
- Both invariants must hold simultaneously during the Migrate phase so the fleet can roll over gradually.

### Irreversibility Asymmetry
Expand and Migrate phases are **fully reversible** — you can stop dual-writing, abandon a backfill, or flip a read path back. The Contract step drops structure, and a dropped column is data you no longer have. This is why all verification is front-loaded before Contract, and why Contract is gated the hardest.

### Objective Gates
Each phase transition is gated on evidence, not a calendar:
| Gate | What to Measure | Blocker (halt if true) |
|------|----------------|------------------------|
| **Expand** | New column/index exists on primary AND all replicas; lock held for milliseconds, not seconds | Breaking DDL; replica lag after schema change |
| **Dual-Write** | New write path active; reconciliation job running; drift rate sustained near zero over a peak cycle | Divergence > 0.01% sustained; missing idempotency key |
| **Backfill** | `count(*) WHERE new_col IS NULL AND should_be_set` = 0, checked on primary; checksum/sample comparison passes | Non-zero un-migrated rows; replica lag over budget |
| **Read Switch** | Error rate flat; p95/p99 latency flat; held across a full traffic cycle including peak | Error rate spike; latency regression |
| **Contract** | (1) Parity still zero; (2) zero old-column references in query logs/deploy manifest; (3) new path served without fallback for a full soak period | Any hidden dependency; any running version still reads old column |

## Process / Phases

### Phase 1: Expand (Additive, Backward-Compatible)

**Goal**: Make the database strictly more capable without removing or redefining anything old.

1. Add new nullable columns, new tables, or new indexes.
2. Use online DDL to avoid blocking locks:
   - PostgreSQL: `CREATE INDEX CONCURRENTLY`, `ALTER TABLE ... ADD COLUMN ... DEFAULT ...` (PG 11+ adds metadata-only for constant defaults)
   - MySQL: `ALGORITHM=INPLACE, LOCK=NONE`
3. Add check constraints as `NOT VALID` first; validate in a separate step (PostgreSQL: `ALTER TABLE ... VALIDATE CONSTRAINT ...`).
4. Set a low `lock_timeout` so a migration that would block fails fast instead of queueing the connection pool.

**Gate to proceed**: New structure exists on primary and all replicas. Old application code still runs correctly.

**Rollback**: Drop the new column/index. Safe only if no application instance has begun writing to it.

```sql
-- PostgreSQL: expand with lock timeout guard
SET lock_timeout = '3s';
ALTER TABLE orders ADD COLUMN order_status TEXT;
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_orders_order_status ON orders (order_status);
```

### Phase 2: Dual-Write (Synchronization)

**Goal**: Every mutation is applied to both old and new shape so whichever version a request hits, it sees current data.

1. Deploy application code that writes to both old and new columns on every insert/update.
2. Gate the new write path behind a feature flag (disablable per tenant, instantly).
3. **Same database**: wrap both writes in a single local transaction — they commit or roll back together.
4. **Separate store**: use a transactional outbox — write the legacy row and an outbox entry in one transaction; an async worker delivers to the target with at-least-once, idempotent delivery.
5. Every target write must be idempotent: `ON CONFLICT (key) DO UPDATE SET col = EXCLUDED.col` (PostgreSQL) or `INSERT ... ON DUPLICATE KEY UPDATE` (MySQL). The DO UPDATE clause must assign **absolute values** from the source, never relative deltas (`col = col + n`).
6. Deploy a reconciliation job and drift alert BEFORE enabling dual-write, not after.

**Gate to proceed**: Reconciliation mismatch rate at or near zero, sustained over a full peak cycle.

**Rollback**: Disable the new write path via flag. No deploy required. The old column remains current.

### Phase 3: Backfill (Idempotent, Batched, Resumable)

**Goal**: Populate the new shape for all pre-existing rows without starving production.

1. Run as a **separate post-deploy worker**, NOT inside the deploy step or inside a migration transaction.
2. Use **keyset pagination**: `WHERE id > :cursor ORDER BY id ASC LIMIT :batch_size`. Never `LIMIT/OFFSET` (degrades to sequential scan, quadratic cost).
3. Make each batch **idempotent**:
   - For UPDATE: guard with `WHERE new_col IS NULL` so re-runs are no-ops.
   - For INSERT into a new table: use upserts (`ON CONFLICT DO UPDATE` / `ON DUPLICATE KEY UPDATE`) with absolute values.
4. **Commit each batch in its own short transaction** (1,000–5,000 rows). Keep lock hold time in milliseconds.
5. Persist a **progress cursor** in the same transaction as the batch data, so a crash can never leave the cursor ahead of the data.
6. **Throttle on replica lag**: before each batch, check the slowest replica's lag; if it exceeds budget, sleep and re-sample. The backfill's rate is governed by lag, not by a fixed sleep.
7. Start with 1,000 rows per batch. Increase to 5,000–10,000 only if lock waits stay under 50ms. For hot tables, reduce to 500.
8. Use `FOR UPDATE SKIP LOCKED` (PostgreSQL) or equivalent so the backfill doesn't block on rows being modified by live traffic.

**Gate to proceed**: `SELECT count(*) FROM target WHERE new_col IS NULL AND should_be_set` returns 0 on the primary. Row-count and sampled checksum comparison between old and new shapes passes with zero mismatches.

**Rollback**: Halt the backfill. With idempotent design + `IS NULL` guards, a partial backfill is safe to leave in place. Resume later from the last committed cursor. To abandon entirely: flip the feature flag, stop dual-writing.

```sql
-- PostgreSQL: resumable backfill with progress tracking
CREATE TABLE IF NOT EXISTS migration_progress (
  job_name      text PRIMARY KEY,
  last_id       bigint NOT NULL DEFAULT 0,
  rows_updated  bigint NOT NULL DEFAULT 0,
  updated_at    timestamptz NOT NULL DEFAULT now()
);

INSERT INTO migration_progress (job_name, last_id) VALUES ('backfill_order_status', 0)
ON CONFLICT (job_name) DO NOTHING;

-- Per-batch (run in a loop from a worker script):
WITH p AS (
  SELECT last_id FROM migration_progress WHERE job_name = 'backfill_order_status'
), c AS (
  SELECT id FROM orders
  WHERE id > (SELECT last_id FROM p) AND order_status IS NULL
  ORDER BY id LIMIT 5000 FOR UPDATE SKIP LOCKED
), u AS (
  UPDATE orders SET order_status = status
  WHERE id IN (SELECT id FROM c) AND order_status IS NULL
  RETURNING id
)
UPDATE migration_progress
SET last_id = COALESCE((SELECT max(id) FROM u), last_id),
    rows_updated = rows_updated + (SELECT count(*) FROM u),
    updated_at = now()
WHERE job_name = 'backfill_order_status';
```

### Phase 4: Read Switch (Cutover)

**Goal**: Shift reads from the old shape to the new shape with a rollback path intact.

1. Deploy application code that reads from the new column. Dual-write continues so the old column stays current.
2. Gate behind a feature flag or percentage-of-traffic rollout (1% → 10% → 50% → 100%).
3. Monitor error rates and p95/p99 latency at each step. If anything misbehaves, flip back instantly.
4. Keep dual-writing throughout this phase — it is your rollback insurance.

**Gate to proceed to Contract**: Error rate flat, latency flat, held across a full traffic cycle including peak. No regressions observed.

**Rollback**: Flip reads back to the old source immediately. The old column is still present and still being dual-written, so the fallback is intact and recovery is one flag flip.

### Phase 5: Contract (Remove Old Structure)

**Goal**: Drop the old shape. This is the **only irreversible step**.

Before contracting, require **three independent confirmations**:
1. **Parity holds**: backfill count is zero and stays zero across new writes.
2. **No running version reads the old column**: check deploy manifest, query logs, analytics pipelines — not your intentions.
3. **New path has served without fallback long enough** that a load-only defect would have surfaced (minimum: one full deploy cycle + peak traffic window).

Then:
1. Deploy code that no longer references old columns/tables.
2. Drop old objects with a short `lock_timeout` (DROP still needs ACCESS EXCLUSIVE).

**Rollback**: There is no in-place reversal. Restore the dropped column's values from a point-in-time recovery snapshot taken before the drop, then re-run the backfill. This is why Contract is gated behind a grace period and a snapshot.

```sql
-- Contract: the final, irreversible step
SET lock_timeout = '3s';
ALTER TABLE orders DROP COLUMN status;
```

## Best Practices

- **Schema deploys before code.** During a rolling deploy, both versions run at once. If code ships first, it reads a column that doesn't exist yet. Schema-first (additive) means old code ignores the new column and new code finds it ready.
- **Feature flags gate reads, not writes.** Reads flip back instantly; writes don't. A flag on the write path creates a gap where some mutations miss one shape.
- **Backfills are separate jobs.** Never inline a backfill with a schema migration. Schema migration must finish in seconds; backfills run for hours.
- **Build indexes CONCURRENTLY.** A non-concurrent index build on a hot table blocks writes for the entire build duration.
- **Use lock timeouts everywhere.** `SET lock_timeout = '3s'` (PostgreSQL) or `SET SESSION lock_wait_timeout = 3` (MySQL) makes a contended ALTER fail fast instead of taking the service down.
- **Measure on the slowest replica, not the primary.** The primary almost always keeps up while a follower falls behind.
- **Continuously reconcile during dual-write.** A reconciliation job that checksums old and new shapes by key range is the detector for silent divergence. Count parity is not value parity — matching counts can hide millions of wrong rows.
- **Run a post-cutover validation window.** After read switch, continue dual-writing, compare business metrics against baseline, monitor query plans and index health. Delay contract cleanup until stability confidence is high.
- **Rehearse rollback in staging.** Every phase's rollback should be tested with realistic data volumes before production.

## Common Pitfalls

| Pitfall | Consequence | Fix |
|---------|-------------|-----|
| **Naive synchronous dual-write** (write to both, no outbox) | Partial-write divergence on any failure | Use single transaction (same DB) or transactional outbox (separate store) |
| **Relative UPDATE in backfill** (`SET total = total + :delta`) | Re-applied batch doubles the increment | Use absolute values: `SET total = EXCLUDED.total` |
| **LIMIT/OFFSET pagination in backfill** | Quadratic scan cost as pages advance | Use keyset pagination: `WHERE id > :cursor ORDER BY id LIMIT :n` |
| **Monolithic UPDATE backfill** | Locks entire table, bloats WAL, spikes replica lag | Batch by PK range, 1k–5k rows per transaction, commit each |
| **Contracting on elapsed time** | Premature DROP against lagging follower or un-upgraded canary = outage | Contract only on proven parity: zero un-migrated rows + zero old-column refs |
| **Dual-write without reconciliation** | Silent divergence with no detector until cutover | Deploy reconciliation job and drift alert BEFORE enabling dual-write |
| **No idempotency key on target** | Retried deliveries duplicate rows | Unique constraint + `ON CONFLICT DO UPDATE` / `ON DUPLICATE KEY UPDATE` |
| **Forgetting the contract step** | Schema accumulates dead columns/tables; future confusion | Track mid-flight migrations explicitly; plan contract as a separate deploy |
| **Running backfill during unrelated release** | Cannot isolate cause of breakage | Run migrations in dedicated windows; avoid change freezes overlap |

## Worked Example: Column Rename

**Scenario**: Rename `orders.status` → `orders.order_status` on a live table with 10M rows.

| Step | Phase | Action | Gate | Rollback |
|------|-------|--------|------|----------|
| 1 | Expand | `ALTER TABLE orders ADD COLUMN order_status TEXT` (nullable); build index CONCURRENTLY | New column exists on all replicas; old code still works | Drop new column |
| 2 | Dual-Write | Deploy code writing both `status` and `order_status`; gate behind flag | Reconciliation drift ~0% over peak cycle | Disable flag; old column is authoritative |
| 3 | Backfill | Worker: `UPDATE orders SET order_status = status WHERE order_status IS NULL` in 5k batches with `FOR UPDATE SKIP LOCKED`, throttled on replica lag | `count(*) WHERE order_status IS NULL` = 0; sampled checksum match | Pause; resume from cursor; safe to leave partial |
| 4 | Read Switch | Deploy code reading `order_status`; rollout 1%→100% via flag | Error rate flat, p99 flat across peak | Flip reads back to `status`; still dual-written |
| 5 | Contract | Verify zero refs to `status` in logs + manifest; wait one deploy cycle; `ALTER TABLE orders DROP COLUMN status` | Three confirmations pass; snapshot taken | PITR snapshot restore + re-backfill (expensive) |

## Script Usage

Three scripts accompany this skill:

1. **`backfill.py`** — Idempotent, batched, resumable backfill runner with replica-lag throttling and progress tracking. Connects via `DATABASE_URL`. Configurable table, column, batch size, lag threshold.

2. **`parity_check.py`** — Verifies data parity between old and new shapes. Performs row-count comparison, sampled checksum comparison, null-drift detection, and business invariant validation. Outputs a JSON gate report with pass/fail.

3. **`phase_gate.py`** — Objective gate validator for each phase transition. Checks schema existence on replicas, un-migrated row counts, error-rate stability, and old-column reference scans. Outputs JSON with per-gate pass/fail and blocking recommendations.

All scripts read `DATABASE_URL` from the environment and output JSON to stdout.
