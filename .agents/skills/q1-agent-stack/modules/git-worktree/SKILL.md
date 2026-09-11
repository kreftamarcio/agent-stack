---
name: "git-worktree"
description: "Use when starting feature work that needs isolation from current workspace or before executing implementation plans - creates isolated git worktrees with smart directory selection and safety verification"
category: "Documents, Automation & Office"
score: 9.4
rank: 9999
version: "1.0.0"
author: "Q1 Agent Stack & Ecosystem"
---

# git-worktree

## Quando Usar / Triggers de Ativação
Esta habilidade é ativada em pipelines autônomos quando identificada a intenção funcional correspondente.

## Contratos Zod & Circuit Breakers
- maxAttempts: 3
- timeoutMs: 120000
- evidenceRequired: true

## Descrição e Fluxo Operacional
# git-worktree

## Descrição
Use when starting feature work that needs isolation from current workspace or before executing implementation plans - creates isolated git worktrees with smart directory selection and safety verification

## Metadados & Governança
- **Projeto de Origem:** `/alexanderop/workouttracker`
- **Trust Score:** `9.4`
- **Benchmark Score:** `97`
- **Consultas Relacionadas:** `git`

## Instruções de Uso
Esta skill foi validada e indexada no repositório canônico a partir do catálogo Context7.
Para execução determinística, utilize os contratos de I/O tipados e guardrails definidos no ecossistema.
