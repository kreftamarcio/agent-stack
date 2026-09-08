---
name: postgres-schema-design
description: Design or review PostgreSQL schemas with explicit invariants, constraints, ownership, lifecycle, and evidence-based normalization decisions.
category: "Design, Frontend & Creative"
---

# PostgreSQL Schema Design

## Quando Usar (Triggers de Ativação)
- Use esta skill sempre que for necessário modelar schemas relacionais no PostgreSQL, normalização, constraints de integridade, tipos de dados adequados e convenções de nomenclatura.


## Workflow

1. State each entity, owner, lifecycle, natural identity, and business invariant.
2. Prefer native PostgreSQL types and `NOT NULL` when absence is not meaningful.
3. Enforce invariants with `PRIMARY KEY`, `UNIQUE`, `FOREIGN KEY`, `CHECK`, exclusion constraints, or generated columns where appropriate.
4. Choose surrogate keys for stable references, while preserving real-world uniqueness separately.
5. Model time explicitly: `timestamptz` for instants, timezone policy documented, validity periods separated from ingestion time.
6. Normalize by default. Denormalize only with a measured read requirement and a synchronization contract.
7. Define deletion, retention, audit, tenancy, and PII classification before implementation.
8. Verify every ORM model against generated SQL and the actual migration.

## Required output

Provide DDL, invariant table, relationship cardinalities, index rationale, migration risks, rollback/forward-fix strategy, and unresolved assumptions.

## Refuse

Do not invent columns, copy production PII into fixtures, or claim scale/performance without workload evidence.