---
name: "grill-with-docs"
description: "A relentless interview to sharpen a plan or design, which also creates docs (ADR's and glossary) as we go."
category: "Documents, Automation & Office"
score: 80.0
rank: 9999
version: "1.0.0"
author: "Q1 Agent Stack & Ecosystem"
---

# grill-with-docs

## Quando Usar / Triggers de Ativação
Esta habilidade é ativada em pipelines autônomos quando identificada a intenção funcional correspondente.

## Contratos Zod & Circuit Breakers
- maxAttempts: 3
- timeoutMs: 120000
- evidenceRequired: true

## Descrição e Fluxo Operacional
Call the Skill tool twice, for "grilling" and "domain-modeling".
