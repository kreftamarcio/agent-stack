---
name: data-contract-design
description: Define enforceable dataset contracts covering semantics, schema, ownership, quality, freshness, privacy, compatibility, and failure handling.
category: "Data, ML & Research"
---

# Data Contract Design

## Quando Usar (Triggers de Ativação)
- Use esta skill sempre que for necessário definir contratos executáveis de dados, compatibilidade de schemas (ODCS), propriedade, frescor e tratamento de falhas em datasets corporativos.


## Contract fields

Declare the contract standard and version when using one. Define identity/version/status, purpose and limitations, owner/team and roles, support channels, authoritative definitions, schema, relationships, quality rules, service levels, infrastructure or servers, consumers, compatibility, privacy, and deprecation policy. Do not label an ad hoc document as ODCS-compliant unless it validates against the selected ODCS version.

## Workflow

1. Start from consumer decisions and business meaning, not available columns.
2. Declare one row's grain in one sentence. Reject ambiguous grain.
3. Separate event time, ingestion time, processing time, and validity time.
4. Tie logical business elements to physical objects and properties where the selected standard supports that distinction.
5. Define uniqueness, completeness, referential, range, distribution, and reconciliation checks with thresholds and actions.
6. Define measurable service levels such as freshness, latency, availability, support, end-of-support, or retention only where relevant.
7. Version breaking changes. Additive changes are not automatically safe when consumers use positional schemas or `SELECT *`.
8. Specify late data, deletion, correction, replay, escalation, infrastructure boundaries, and deprecation windows.
9. Implement validation at ingress and publication boundaries; documentation alone is not enforcement.

## Output

Return the declared standard/version, machine-readable contract where possible, human semantics, compatibility matrix, quality/SLO table, ownership/support, infrastructure, privacy controls, and fixtures. Unknown semantics block publication.
