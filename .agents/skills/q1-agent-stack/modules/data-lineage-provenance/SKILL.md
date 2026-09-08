---
name: data-lineage-provenance
description: Capture reproducible source-to-output lineage, code and schema versions, run identity, and evidence for every published dataset.
category: "Data, ML & Research"
---

# Data Lineage and Provenance

## Quando Usar (Triggers de Ativação)
- Use esta skill sempre que for necessário rastrear e mapear a linhagem de dados, transformações de ponta a ponta, impacto de alterações em tabelas ou auditoria de proveniência de dados.


## Model

When implementing OpenLineage, declare the specification version and use its formal core entities: a Job identified by namespace and name, a Run with a stable run ID, and input/output Datasets identified by namespace and name. Emit lifecycle events supported by that version, including `START` and a terminal `COMPLETE`, `FAIL`, or `ABORT`; use facets for versioned metadata instead of inventing incompatible top-level fields.

## Workflow

1. Decide whether the output is generic provenance or OpenLineage-compatible. Do not claim compatibility without schema validation.
2. Define dataset-level lineage first; add column-level lineage where compliance or critical metrics require it.
3. Record source dataset, extraction boundary, input/output schema versions, transformation code commit, environment, quality result, and accountable owner in suitable standard or custom facets.
4. Use stable machine identifiers and namespaces alongside readable names.
5. Hash immutable artifacts when exact reproduction matters; do not hash secrets or expose raw PII as lineage identifiers or facets.
6. Preserve distinct Run identities across retries, backfills, branches, and reprocessing while linking related executions explicitly.
7. Validate that referenced Jobs, Runs, Datasets, commits, schemas, and outputs exist.
8. Emit or reconcile a terminal event for every started run and define retention and access controls for lineage events.

## Output

Return the chosen model/version, validated lineage event or record, and a human-readable graph with verified edges. Mark broken or external lineage explicitly; never fabricate missing edges.
