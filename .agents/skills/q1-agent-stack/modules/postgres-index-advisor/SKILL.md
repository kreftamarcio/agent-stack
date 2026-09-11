---
name: postgres-index-advisor
description: Recommend PostgreSQL indexes only from verified workloads, query plans, selectivity, write cost, and existing index evidence.
category: "Coding, DevOps & Infra"
---

# PostgreSQL Index Advisor

## Quando Usar (Triggers de Ativação)
- Use esta skill sempre que for necessário projetar, auditar ou recomendar índices no PostgreSQL (B-Tree, GIN, BRIN, parciais), evitando índices redundantes ou não utilizados.


## Evidence gate

Require the query, PostgreSQL version, table/index definitions, representative cardinality, and a safe plan. Prefer `EXPLAIN (ANALYZE, BUFFERS)` on sanitized staging or a suitable replica; do not execute mutating statements in production for analysis. Request WAL metrics only when the server supports them and they matter. Without evidence, return hypotheses rather than a recommendation.

## Decision process

1. Confirm the query is correct and parameter values are representative.
2. Inspect filters, join keys, ordering, grouping, and returned columns.
3. Check existing indexes for equivalent left prefixes and unused duplication.
4. Select deliberately: B-tree for common equality/range/order workloads, GIN for supported arrays/JSONB/full-text operations, GiST or SP-GiST for their supported operators, and BRIN for large physically correlated tables.
5. Consider composite column order, partial predicates, expression indexes, `INCLUDE`, collations, and operator classes against the actual operators.
6. Estimate write amplification, storage, vacuum impact, and maintenance burden.
7. When availability requires concurrent creation, document version support, transaction restrictions, longer runtime, extra resource use, and cleanup of an invalid index after failure.
8. Compare before/after plans and latency distributions. Reject indexes that do not produce measured value.

## Output

Return SQL proposal, evidence, expected plan change, operational risk, verification query, and rollback statement. Never promise a speedup without comparable measurements.
