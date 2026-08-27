---
name: medallion-pipeline-contract
description: Design Bronze, Silver, and Gold data layers with explicit trust boundaries, replayability, quality gates, and consumer contracts.
---

# Medallion Pipeline Contract

## Layer rules

- Bronze preserves source fidelity plus ingestion metadata. Do not silently correct source values.
- Silver validates, types, deduplicates, standardizes, and quarantines rejected records with reason codes.
- Gold publishes business-grain facts, dimensions, aggregates, or serving tables with named owners and consumers.

## Workflow

1. Inventory sources, legal basis, cadence, schema volatility, identifiers, and replay limits.
2. Define immutable or append-preserving Bronze records with source URI/system, ingestion time, batch/run ID, content hash, and schema version.
3. Define deterministic Silver transformations, dedup keys, survivorship, late-arrival policy, and quality expectations.
4. Define Gold grain and metric semantics before aggregation.
5. Make every layer reconstructable from the previous durable layer or document the exception.
6. Track lineage from source through code version to output partition/table.
7. Test replay, duplicate delivery, schema drift, partial failure, and correction/backfill.

## Anti-patterns

No direct source-to-Gold pipeline, destructive Bronze cleanup, silent quarantine loss, or metric without grain and owner.