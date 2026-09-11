---
name: postgres-explain-analyze
description: Interpret PostgreSQL execution plans using actual rows, loops, buffers, spills, estimates, and workload context without guessing.
category: "Data, ML & Research"
---

# PostgreSQL EXPLAIN ANALYZE

## Quando Usar (Triggers de Ativação)
- Use esta skill sempre que for necessário diagnosticar planos de execução lentos no PostgreSQL via EXPLAIN (ANALYZE, BUFFERS), identificando seq scans, gargalos de I/O e memory spills.


## Safety

`EXPLAIN ANALYZE` executes the statement. Do not run it on a production mutating statement merely to inspect a plan. Use `EXPLAIN` without `ANALYZE`, or reproduce the workload with sanitized data in an approved staging or replica environment. A transaction rollback does not neutralize locks, triggers, external effects, runtime load, or sequence consumption.

## Reading process

1. Capture PostgreSQL version, query, parameters, schema, indexes, statistics state, plan options, and representative workload.
2. Read planning time, execution time, top-level flow, and row production before isolating a bottleneck.
3. Treat node times as inclusive rather than additive. Interpret `actual time`, rows, and buffers together, multiplying per-loop work by `loops` where appropriate.
4. Compare estimated rows with actual rows to detect selectivity or cardinality failures; distinguish estimation error from execution cost.
5. Inspect available shared/local/temp buffers, disk spills, heap fetches, rows removed by filter, sort method, parallel workers, and WAL metrics. Check version support before requesting an option.
6. Account for instrumentation overhead. `EXPLAIN ANALYZE` can change runtime, and timing overhead varies by system; compare equivalent captures instead of treating one run as absolute truth.
7. Diagnose before prescribing: stale statistics, skew, non-sargable predicate, poor join order, missing or duplicate index, insufficient memory, bloat, or excessive result volume.
8. Change one variable at a time and capture before/after plans under equivalent inputs.

## Output

Report the bottleneck candidate, plan evidence, estimation evidence, root-cause confidence, smallest safe experiment, expected signal, and rollback. A sequential scan is not automatically a bug; justify it against table size and selectivity.
