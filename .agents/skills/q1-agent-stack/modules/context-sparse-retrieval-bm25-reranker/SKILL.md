---
name: context-sparse-retrieval-bm25-reranker
description: "Reranking híbrido combinando esparsidade BM25 e embeddings densos para seleção de contexto de alta precisão."
domain: context
status: unverified
source_repo: kreftamarcio/q1-agent-stack@ce3c5c2a386bafedd05ab1500a5a18ed8aed3a18:.agents/skills/q1-agent-stack/modules/context-sparse-retrieval-bm25-reranker/SKILL.md
license: MIT
---

# Context Sparse Retrieval Bm25 Reranker

Fusão recíproca de ranqueamento (RRF) combinando correspondência léxica de palavras-chave raras (IDs, nomes de funções) com busca vetorial conceitual.

## 1. Gatilhos de Ativação & Recusa
- **Quando Usar:** Recuperação de contexto em grandes repositórios de código onde nomes exatos de identificadores e termos técnicos são críticos.
- **Quando Recusar:** Bases de dados pequenas onde busca linear exata em memória é trivial.

## 2. Contrato de Entrada e Saída (TypeScript / Zod)
```typescript
import { z } from "zod";

export const ContextSparseRetrievalBm25RerankerInputSchema = z.object({
  queryText: z.string(),
  candidateDocuments: z.array(z.object({
    docId: z.string(),
    textContent: z.string(),
    bm25Score: z.number().nonnegative(),
    denseSimilarity: z.number().min(0).max(1)
  })).min(2),
  topK: z.number().int().positive().default(5)
}).strict();

export const ContextSparseRetrievalBm25RerankerOutputSchema = z.object({
  rankedResults: z.array(z.object({
    docId: z.string(),
    fusedScore: z.number().min(0).max(1),
    rankPosition: z.number().int().positive()
  })),
  selectionConfidence: z.number().min(0).max(1)
}).strict();

export type TContextSparseRetrievalBm25RerankerInput = z.infer<typeof ContextSparseRetrievalBm25RerankerInputSchema>;
export type TContextSparseRetrievalBm25RerankerOutput = z.infer<typeof ContextSparseRetrievalBm25RerankerOutputSchema>;
```

## 3. Procedimento de Execução & Algoritmo
1. Normaliza os escores BM25 e de similaridade vetorial densa de cada documento candidato.
2. Aplica o algoritmo Reciprocal Rank Fusion (RRF): score = (1 / (60 + rank_bm25)) + (1 / (60 + rank_dense)).
3. Ordena os documentos pelo score final combinado de fusão.
4. Seleciona os Top-K documentos mais relevantes e formata para injeção no contexto do modelo.

## 4. Guardrails & Invariantes de Segurança
Documentos contendo nomes de classes exatamente coincidentes com a query não devem ser penalizados na fusão.
