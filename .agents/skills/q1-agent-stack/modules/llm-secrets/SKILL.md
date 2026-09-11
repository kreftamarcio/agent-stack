---
name: "llm-secrets"
description: "List available LLM-accessible credentials. Use when you need API keys, passwords, or other secrets that have been made available to you."
category: "Documents, Automation & Office"
score: 8.2
rank: 9999
version: "1.0.0"
author: "Q1 Agent Stack & Ecosystem"
---

# llm-secrets

## Quando Usar / Triggers de Ativação
Esta habilidade é ativada em pipelines autônomos quando identificada a intenção funcional correspondente.

## Contratos Zod & Circuit Breakers
- maxAttempts: 3
- timeoutMs: 120000
- evidenceRequired: true

## Descrição e Fluxo Operacional
# llm-secrets

## Descrição
List available LLM-accessible credentials. Use when you need API keys, passwords, or other secrets that have been made available to you.

## Metadados & Governança
- **Projeto de Origem:** `/stephengpope/thepopebot`
- **Trust Score:** `8.2`
- **Benchmark Score:** `100`
- **Consultas Relacionadas:** `llm`

## Instruções de Uso
Esta skill foi validada e indexada no repositório canônico a partir do catálogo Context7.
Para execução determinística, utilize os contratos de I/O tipados e guardrails definidos no ecossistema.
