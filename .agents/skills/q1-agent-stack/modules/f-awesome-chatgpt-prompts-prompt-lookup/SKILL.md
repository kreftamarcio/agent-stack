---
name: "prompt-lookup"
description: "Activates when the user asks about AI prompts, needs prompt templates, wants to search for prompts, or mentions prompts.chat. Use for discovering, retrieving, and improving prompts."
category: "Documents, Automation & Office"
score: 10.0
rank: 9999
version: "1.0.0"
author: "Q1 Agent Stack & Ecosystem"
---

# prompt-lookup

## Quando Usar / Triggers de Ativação
Esta habilidade é ativada em pipelines autônomos quando identificada a intenção funcional correspondente.

## Contratos Zod & Circuit Breakers
- maxAttempts: 3
- timeoutMs: 120000
- evidenceRequired: true

## Descrição e Fluxo Operacional
# prompt-lookup

## Descrição
Activates when the user asks about AI prompts, needs prompt templates, wants to search for prompts, or mentions prompts.chat. Use for discovering, retrieving, and improving prompts.

## Metadados & Governança
- **Projeto de Origem:** `/f/awesome-chatgpt-prompts`
- **Trust Score:** `10`
- **Benchmark Score:** `72`
- **Consultas Relacionadas:** `prompt`

## Instruções de Uso
Esta skill foi validada e indexada no repositório canônico a partir do catálogo Context7.
Para execução determinística, utilize os contratos de I/O tipados e guardrails definidos no ecossistema.
