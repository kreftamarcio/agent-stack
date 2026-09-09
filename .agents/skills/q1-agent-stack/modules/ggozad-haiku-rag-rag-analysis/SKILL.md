---
name: "rag-analysis"
description: "Computational analysis of the knowledge base via code execution in a sandboxed Python interpreter. Use for questions requiring counting, aggregation, statistics, data traversal, comparison across documents, or any task best answered by writ"
category: "Documents, Automation & Office"
score: 9.2
rank: 9999
version: "1.0.0"
author: "Q1 Agent Stack & Ecosystem"
---

# rag-analysis

## Quando Usar / Triggers de Ativação
Esta habilidade é ativada em pipelines autônomos quando identificada a intenção funcional correspondente.

## Contratos Zod & Circuit Breakers
- maxAttempts: 3
- timeoutMs: 120000
- evidenceRequired: true

## Descrição e Fluxo Operacional
# rag-analysis

## Descrição
Computational analysis of the knowledge base via code execution in a sandboxed Python interpreter. Use for questions requiring counting, aggregation, statistics, data traversal, comparison across documents, or any task best answered by writing Python code. Examples: "how many pages?", "compare table 3 across documents", "calculate average word count", "extract all email addresses".

## Metadados & Governança
- **Projeto de Origem:** `/ggozad/haiku.rag`
- **Trust Score:** `9.2`
- **Benchmark Score:** `97`
- **Consultas Relacionadas:** `rag`

## Instruções de Uso
Esta skill foi validada e indexada no repositório canônico a partir do catálogo Context7.
Para execução determinística, utilize os contratos de I/O tipados e guardrails definidos no ecossistema.
