---
name: "llm-test"
description: "Guidelines for writing tests for LLM-related functionality"
category: "Documents, Automation & Office"
score: 80.0
rank: 9999
version: "1.0.0"
author: "Q1 Agent Stack & Ecosystem"
---

# llm-test

## Quando Usar / Triggers de Ativação
Esta habilidade é ativada em pipelines autônomos quando identificada a intenção funcional correspondente.

## Contratos Zod & Circuit Breakers
- maxAttempts: 3
- timeoutMs: 120000
- evidenceRequired: true

## Descrição e Fluxo Operacional
Read and follow `.claude/skills/testing/llm.md`.

For normal LLM tests, do not pin fixture users to a specific `aiProvider` / `aiModel`; leave them `null` unless the test is explicitly about model-selection behavior.
