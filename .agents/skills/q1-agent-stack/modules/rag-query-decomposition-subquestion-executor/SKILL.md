---
name: rag-query-decomposition-subquestion-executor
description: "Decomposição recursiva de consultas complexas multi-facetadas em sub-perguntas atômicas com agregação."
domain: rag
status: unverified
source_repo: kreftamarcio/q1-agent-stack@c26ff92058c4914ea9596df541685357a924a98d:.agents/skills/q1-agent-stack/modules/rag-query-decomposition-subquestion-executor/SKILL.md
license: MIT
---

# Rag Query Decomposition Subquestion Executor

Quebra perguntas compostas (ex: 'compare o desempenho do Postgres e MongoDB sob carga de escrita') em perguntas independentes para busca especializada.

## 1. Gatilhos de Ativação & Recusa
- **Quando Usar:** Perguntas de comparação, análises comparativas e pesquisas abrangentes com múltiplos tópicos simultâneos.
- **Quando Recusar:** Consultas atômicas simples de passo único.

## 2. Contrato de Entrada e Saída (TypeScript / Zod)
```typescript
import { z } from "zod";

export const RagQueryDecompositionSubquestionExecutorInputSchema = z.object({
  complexQuery: z.string(),
  maxSubQuestions: z.number().int().min(2).max(6).default(3)
}).strict();

export const RagQueryDecompositionSubquestionExecutorOutputSchema = z.object({
  subQuestions: z.array(z.string()).min(2),
  executionPlan: z.array(z.object({
    stepIndex: z.number().int().positive(),
    subQuery: z.string(),
    targetDomain: z.string()
  })),
  decompositionApproved: z.boolean()
}).strict();

export type TRagQueryDecompositionSubquestionExecutorInput = z.infer<typeof RagQueryDecompositionSubquestionExecutorInputSchema>;
export type TRagQueryDecompositionSubquestionExecutorOutput = z.infer<typeof RagQueryDecompositionSubquestionExecutorOutputSchema>;
```

## 3. Procedimento de Execução & Algoritmo
1. Analisa a estrutura lógica da consulta identificando conjunções, contrastes e entidades distintas.
2. Formula perguntas atômicas focadas em cada entidade e aspecto específico da comparação.
3. Executa as buscas de recuperação em paralelo para cada uma das sub-perguntas.
4. Consolida as passagens recuperadas de todas as ramificações em um relatório comparativo estruturado.

## 4. Guardrails & Invariantes de Segurança
Nenhuma sub-pergunta pode ser vazia ou idêntica à pergunta original sob pena de falha do estágio de decomposição.
