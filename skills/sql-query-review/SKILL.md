---
name: sql-query-review
description: Review SQL changes against the real schema for correctness, cardinality, null behavior, duplication risk, and measurable performance.
---

# SQL Query Review

## Contract

Never review SQL from syntax alone. Read the target schema, constraints, indexes, engine/version, representative row counts, and the exact query or migration. Unknown facts stay `UNVERIFIED`.

## Workflow

1. Identify engine, version, schemas, tables, keys, nullability, constraints, indexes, and expected cardinality.
2. Prove join cardinality. Flag every many-to-many path not explicitly intended.
3. Check three-valued logic: `NULL`, `NOT IN`, nullable comparisons, outer joins, and aggregate behavior.
4. Check determinism: stable ordering, tie breakers, timezone, collation, and repeatable pagination.
5. Check correctness before performance. Do not optimize a query whose contract is unclear.
6. Validate with fixtures covering empty input, duplicates, nulls, boundary dates, and late updates.
7. For performance claims, require `EXPLAIN (ANALYZE, BUFFERS)` from a safe non-production environment or label the claim unverified.

## Output

Return findings as: severity, file/query, evidence, consequence, minimal correction, and verification command. No evidence means no finding.

## Stop conditions

Pass only when the result contract is satisfied, tests cover edge cases, and any performance statement has a measured plan.