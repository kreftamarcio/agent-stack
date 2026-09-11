---
name: "eval-runner"
description: "Create and run agent evals to verify AI output quality. Use when the user asks to test agent outputs, create eval cases, or benchmark skill performance."
category: "Documents, Automation & Office"
score: 8.6
rank: 9999
version: "1.0.0"
author: "Q1 Agent Stack & Ecosystem"
---

# eval-runner

## Quando Usar / Triggers de Ativação
Esta habilidade é ativada em pipelines autônomos quando identificada a intenção funcional correspondente.

## Contratos Zod & Circuit Breakers
- maxAttempts: 3
- timeoutMs: 120000
- evidenceRequired: true

## Descrição e Fluxo Operacional
# eval-runner

## Descrição
Create and run agent evals to verify AI output quality. Use when the user asks to test agent outputs, create eval cases, or benchmark skill performance.

## Metadados & Governança
- **Projeto de Origem:** `/nickolai-brennan/__vault`
- **Trust Score:** `8.6`
- **Benchmark Score:** `72`
- **Consultas Relacionadas:** `eval`

## Instruções de Uso
Esta skill foi validada e indexada no repositório canônico a partir do catálogo Context7.
Para execução determinística, utilize os contratos de I/O tipados e guardrails definidos no ecossistema.
