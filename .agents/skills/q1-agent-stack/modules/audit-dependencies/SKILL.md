---
name: "audit-dependencies"
description: "Use when fixing dependency vulnerabilities, running pnpm audit, or when the audit-dependencies CI check fails"
category: "Documents, Automation & Office"
score: 9.4
rank: 9999
version: "1.0.0"
author: "Q1 Agent Stack & Ecosystem"
---

# audit-dependencies

## Quando Usar / Triggers de Ativação
Esta habilidade é ativada em pipelines autônomos quando identificada a intenção funcional correspondente.

## Contratos Zod & Circuit Breakers
- maxAttempts: 3
- timeoutMs: 120000
- evidenceRequired: true

## Descrição e Fluxo Operacional
# audit-dependencies

## Descrição
Use when fixing dependency vulnerabilities, running pnpm audit, or when the audit-dependencies CI check fails

## Metadados & Governança
- **Projeto de Origem:** `/payloadcms/payload`
- **Trust Score:** `9.4`
- **Benchmark Score:** `95`
- **Consultas Relacionadas:** `audit`

## Instruções de Uso
Esta skill foi validada e indexada no repositório canônico a partir do catálogo Context7.
Para execução determinística, utilize os contratos de I/O tipados e guardrails definidos no ecossistema.
