---
name: medallion-pipeline-contract
description: Design Bronze, Silver, and Gold data layers with explicit trust boundaries, replayability, quality gates, and consumer contracts.
category: "Design, Frontend & Creative"
---

# Medallion Pipeline Contract

## Quando Usar (Triggers de Ativação)
- Use esta skill sempre que for necessário estruturar ou auditar pipelines de dados na arquitetura Medalhão (Bronze, Silver, Gold), garantindo contratos formais entre as camadas de refinamento.


## Pattern status

Treat medallion as a recommended data-design pattern, not a universal law. Use it when progressive quality layers improve replayability, governance, reuse, or consumer clarity. A simpler path is valid when its risk, evidence, ownership, and recovery model are documented and tested.

## Layer rules

- Bronze preserves source fidelity plus ingestion metadata with minimal transformation.
- Silver validates, types, deduplicates, standardizes, and handles rejected records under an explicit policy.
- Gold publishes business-grain facts, dimensions, aggregates, or serving tables with named owners and consumers.

## Workflow

1. Inventory sources, lawful basis where applicable, cadence, schema volatility, identifiers, consumers, and replay limits.
2. Decide whether Bronze/Silver/Gold is justified; record omitted layers and compensating controls.
3. For Bronze, preserve source records or a reproducible equivalent with source, ingestion time, run ID, content hash, and schema version.
4. For Silver, define deterministic transformations, dedup keys, survivorship, late-arrival policy, and quality expectations.
5. For Gold, define grain and metric semantics before aggregation.
6. Make each durable output reconstructable from an authoritative predecessor or document why reconstruction is impossible and how recovery works.
7. Track lineage from source through code version to output dataset.
8. Test replay, duplicate delivery, schema drift, partial failure, correction, and backfill.

## Anti-patterns

Reject undocumented trust jumps, destructive loss of the only recoverable source, silent quarantine loss, and metrics without grain or owner. Allow direct source-to-serving flows only when scope, quality, lineage, replay, and recovery are explicitly proven.
