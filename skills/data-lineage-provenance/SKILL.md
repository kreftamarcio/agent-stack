---
name: data-lineage-provenance
description: Capture reproducible source-to-output lineage, code and schema versions, run identity, and evidence for every published dataset.
---

# Data Lineage and Provenance

## Minimum provenance

Record source system/object, source version or extraction boundary, ingestion/run ID, event and processing times, input/output schema versions, transformation code commit, environment, output table/partition, quality result, and responsible owner.

## Workflow

1. Define dataset-level lineage first; add column-level lineage where compliance or critical metrics require it.
2. Use stable machine identifiers alongside readable names.
3. Hash immutable artifacts when exact reproduction matters; do not hash secrets or expose raw PII.
4. Connect each Gold metric to source fields, transformation version, and quality checks.
5. Preserve lineage across retries, backfills, branches, and reprocessing without pretending a new run is the original run.
6. Validate that referenced sources, commits, schemas, and outputs exist.
7. Define retention and access controls for provenance logs.

## Output

A lineage record and human-readable graph with verified links. Mark broken or external lineage explicitly; never fabricate missing edges.