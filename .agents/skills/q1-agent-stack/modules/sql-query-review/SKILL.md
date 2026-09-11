---
name: sql-query-review
description: Review SQL changes against the real schema for correctness, cardinality, null behavior, duplication risk, and measurable performance.
category: "Data, ML & Research"
---

# SQL Query Review

## Quando Usar (Triggers de Ativação)
- Use esta skill sempre que for necessário revisar e otimizar queries SQL complexas, garantindo sargability, evitando joins cartesianos e validando concorrência e locks.


## Contract

Detect the database engine and exact version before applying dialect, planner, or diagnostic rules. Read the target schema, constraints, indexes, representative cardinalities, and exact query or migration. Unknown facts stay `UNVERIFIED`.

## Workflow

1. Identify engine/version, schemas, tables, keys, nullability, constraints, indexes, expected cardinality, and SQL mode or compatibility settings.
2. Prove join cardinality. Flag every many-to-many path not explicitly intended.
3. Check three-valued logic: `NULL`, `NOT IN`, nullable comparisons, outer joins, and aggregate behavior.
4. Check determinism: stable ordering, tie breakers, timezone, collation, and repeatable pagination.
5. Check correctness before performance. Do not optimize a query whose result contract is unclear.
6. Validate with fixtures covering empty input, duplicates, nulls, boundary dates, and late updates.
7. Select diagnostics supported by the detected engine/version. For PostgreSQL, a safe read-only workload may use `EXPLAIN (ANALYZE, BUFFERS)` outside production; other engines require their official equivalent. Label unmeasured performance claims unverified.
8. Never run an execution-plan option that executes mutating SQL merely to inspect it.

## Output

Return engine/version, severity, file/query, evidence, consequence, minimal correction, and engine-valid verification command. No evidence means no finding.

## Stop conditions

Pass only when the result contract is satisfied, tests cover edge cases, and any performance statement has a comparable measured plan.
