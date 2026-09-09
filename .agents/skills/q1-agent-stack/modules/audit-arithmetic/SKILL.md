---
name: "audit-arithmetic"
description: "Audit for arithmetic and boundary bugs (overflow, off-by-one, drift)"
category: "Documents, Automation & Office"
score: 9.2
rank: 9999
version: "1.0.0"
author: "Q1 Agent Stack & Ecosystem"
---

# audit-arithmetic

## Quando Usar / Triggers de Ativação
Esta habilidade é ativada em pipelines autônomos quando identificada a intenção funcional correspondente.

## Contratos Zod & Circuit Breakers
- maxAttempts: 3
- timeoutMs: 120000
- evidenceRequired: true

## Descrição e Fluxo Operacional
# audit-arithmetic

## Descrição
Audit for arithmetic and boundary bugs (overflow, off-by-one, drift)

## Metadados & Governança
- **Projeto de Origem:** `/ben-manes/caffeine`
- **Trust Score:** `9.2`
- **Benchmark Score:** `72`
- **Consultas Relacionadas:** `audit`

## Instruções de Uso
Esta skill foi validada e indexada no repositório canônico a partir do catálogo Context7.
Para execução determinística, utilize os contratos de I/O tipados e guardrails definidos no ecossistema.
