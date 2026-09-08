---
name: data-quality-expectations
description: Turn data quality requirements into executable checks with severity, quarantine, observability, and fail-closed publication decisions.
category: "Data, ML & Research"
---

# Data Quality Expectations

## Quando Usar (Triggers de Ativação)
- Use esta skill sempre que for necessário definir testes automatizados de qualidade de dados, expectativas estatísticas, validação de integridade referencial ou regras de aceitação de dados.


## Workflow

1. Tie each expectation to a business risk and dataset grain.
2. Cover schema/type, completeness, uniqueness, validity, referential integrity, consistency, freshness, volume, and distribution drift.
3. Assign action per rule: observe, quarantine row, fail batch, or block publication. Critical invariants fail closed.
4. Preserve rejected records with source identifiers, reason code, rule version, run ID, and timestamps; restrict PII access.
5. Set thresholds from measured baselines and business tolerance, not arbitrary round numbers.
6. Prevent denominator games: publish rejected/total counts and distinguish missing from invalid.
7. Version rules and test them against valid, invalid, boundary, null, duplicate, and adversarial fixtures.
8. Alert the accountable owner with actionable evidence and replay path.

## Output

Expectation ID, SQL/code assertion, scope, threshold, severity, action, evidence fields, owner, and remediation. Never silently coerce bad data to make a check pass.