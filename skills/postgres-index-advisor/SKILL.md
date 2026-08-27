---
name: postgres-index-advisor
description: Recommend PostgreSQL indexes only from verified workloads, query plans, selectivity, write cost, and existing index evidence.
---

# PostgreSQL Index Advisor

## Evidence gate

Require the query, PostgreSQL version, table/index definitions, representative cardinality, and preferably `EXPLAIN (ANALYZE, BUFFERS, WAL)`. Without them, offer hypotheses only.

## Decision process

1. Confirm the query is correct and parameter values are representative.
2. Inspect filters, join keys, ordering, grouping, and returned columns.
3. Check existing indexes for equivalent left prefixes and unused duplication.
4. Select deliberately: B-tree for equality/range/order, GIN for arrays/JSONB/full-text, GiST/SP-GiST for supported spatial/range/search workloads, BRIN for large physically correlated tables.
5. Consider composite column order, partial predicates, expression indexes, `INCLUDE`, and operator classes.
6. Estimate write amplification, storage, vacuum impact, and maintenance burden.
7. Use `CREATE INDEX CONCURRENTLY` when production availability requires it, while documenting transaction and failure-cleanup constraints.
8. Compare before/after plans and latency distributions. Drop recommendations that do not produce measured value.

## Output

SQL proposal, evidence, expected plan change, operational risk, verification query, and rollback statement. Never promise speedups without measurements.