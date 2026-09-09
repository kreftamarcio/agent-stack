---
name: "workflow"
description: "Creates durable, resumable workflows using Vercel's Workflow DevKit. Use when building workflows that need to survive restarts, pause for external events, retry on failure, or coordinate multi-step operations over time. Triggers on mentions"
category: "Documents, Automation & Office"
score: 9.8
rank: 9999
version: "1.0.0"
author: "Q1 Agent Stack & Ecosystem"
---

# workflow

## Quando Usar / Triggers de Ativação
Esta habilidade é ativada em pipelines autônomos quando identificada a intenção funcional correspondente.

## Contratos Zod & Circuit Breakers
- maxAttempts: 3
- timeoutMs: 120000
- evidenceRequired: true

## Descrição e Fluxo Operacional
# workflow

## Descrição
Creates durable, resumable workflows using Vercel's Workflow DevKit. Use when building workflows that need to survive restarts, pause for external events, retry on failure, or coordinate multi-step operations over time. Triggers on mentions of "workflow", "durable functions", "resumable", "workflow devkit", or step-based orchestration.

## Metadados & Governança
- **Projeto de Origem:** `/pedronauck/skills`
- **Trust Score:** `9.8`
- **Benchmark Score:** `95`
- **Consultas Relacionadas:** `workflow`

## Instruções de Uso
Esta skill foi validada e indexada no repositório canônico a partir do catálogo Context7.
Para execução determinística, utilize os contratos de I/O tipados e guardrails definidos no ecossistema.
