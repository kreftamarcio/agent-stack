---
name: data-contract-design
description: Define enforceable dataset contracts covering semantics, schema, ownership, quality, freshness, privacy, compatibility, and failure handling.
---

# Data Contract Design

## Contract fields

Define dataset name/version, owner, purpose, grain, keys, field semantics, types/nullability, units, timezone, allowed values, PII classification, retention, freshness SLO, quality rules, consumers, and compatibility policy.

## Workflow

1. Start from consumer decisions and business meaning, not available columns.
2. Declare one row's grain in one sentence. Reject ambiguous grain.
3. Separate event time, ingestion time, processing time, and validity time.
4. Define uniqueness, completeness, referential, range, distribution, and reconciliation checks with thresholds and actions.
5. Version breaking changes. Additive changes are not automatically safe if consumers use positional schemas or `SELECT *`.
6. Specify late data, deletion, correction, replay, ownership, escalation, and deprecation windows.
7. Implement validation at ingress and publication boundaries; documentation alone is not enforcement.

## Output

Machine-readable schema where possible, human semantics, compatibility matrix, quality/SLO table, privacy controls, and test fixtures. Unknown semantics block publication.