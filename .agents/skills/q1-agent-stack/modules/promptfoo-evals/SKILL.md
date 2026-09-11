---
name: "promptfoo-evals"
description: "Write, refine, run, and QA promptfoo evaluation suites: promptfooconfig.yaml, prompts, providers, vars, tests, assertions, model-graded rubrics, transforms, datasets, exports, and CI gates. Use for non-redteam eval coverage, regression test"
category: "Documents, Automation & Office"
score: 7.9
rank: 9999
version: "1.0.0"
author: "Q1 Agent Stack & Ecosystem"
---

# promptfoo-evals

## Quando Usar / Triggers de Ativação
Esta habilidade é ativada em pipelines autônomos quando identificada a intenção funcional correspondente.

## Contratos Zod & Circuit Breakers
- maxAttempts: 3
- timeoutMs: 120000
- evidenceRequired: true

## Descrição e Fluxo Operacional
# promptfoo-evals

## Descrição
Write, refine, run, and QA promptfoo evaluation suites: promptfooconfig.yaml, prompts, providers, vars, tests, assertions, model-graded rubrics, transforms, datasets, exports, and CI gates. Use for non-redteam eval coverage, regression tests, or new eval matrices. Do not use for adversarial redteam plugin or strategy setup.

## Metadados & Governança
- **Projeto de Origem:** `/promptfoo/promptfoo`
- **Trust Score:** `7.9`
- **Benchmark Score:** `82`
- **Consultas Relacionadas:** `eval`

## Instruções de Uso
Esta skill foi validada e indexada no repositório canônico a partir do catálogo Context7.
Para execução determinística, utilize os contratos de I/O tipados e guardrails definidos no ecossistema.
