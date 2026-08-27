---
name: postgres-explain-analyze
description: Interpret PostgreSQL execution plans using actual rows, loops, buffers, spills, estimates, and workload context without guessing.
---

# PostgreSQL EXPLAIN ANALYZE

## Safety

`EXPLAIN ANALYZE` executes the statement. Never run mutating statements in production without an enclosing rollback-safe procedure and explicit approval. Prefer a sanitized replica or staging dataset.

## Reading order

1. Capture PostgreSQL version, query, parameters, schema, indexes, and plan options.
2. Read total execution and planning time, then walk from the most expensive actual node upward.
3. Multiply per-loop values by loops. Compare estimated rows with actual rows to detect statistics/cardinality failures.
4. Inspect shared/local/temp buffers, disk spills, heap fetches, rows removed by filter, sort method, parallel workers, and WAL where available.
5. Diagnose before prescribing: stale statistics, skew, non-sargable predicate, poor join order, missing/duplicate index, insufficient memory, table bloat, or excessive result volume.
6. Change one variable at a time and capture the before/after plan.

## Output

Bottleneck, plan evidence, root-cause confidence, smallest experiment, expected signal, and rollback. A sequential scan is not automatically a bug; justify it against table size and selectivity.