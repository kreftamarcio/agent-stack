---
name: rag-dense-passage-retrieval-biencoder
description: "Recuperação de passagens densas via modelo bi-encoder com indexação aproximada HNSW para busca semântica em escala de sub-segundo."
domain: rag
status: unverified
source_repo: sheenabrantleybfl8f-png/ski@c26ff92058c4914ea9596df541685357a924a98d:.agents/skills/q1-agent-stack/modules/rag-dense-passage-retrieval-biencoder/SKILL.md
license: MIT
---

# Rag Dense Passage Retrieval Biencoder

Mapeia consultas e passagens de texto em um espaço vetorial denso compartilhado, utilizando índices de grafos HNSW para busca por similaridade de cosseno de altíssima velocidade.

## 1. Gatilhos de Ativação & Recusa
- **Quando Usar:** Bases de conhecimento com mais de 100.000 documentos onde busca semântica aproximada de baixa latência é necessária.
- **Quando Recusar:** Casos onde correspondência exata de identificadores alfanuméricos raros é o único critério de busca.

## 2. Contrato de Entrada e Saída (TypeScript / Zod)
```typescript
import { z } from "zod";

export const RagDensePassageRetrievalBiencoderInputSchema = z.object({
  queryText: z.string().min(3),
  topK: z.number().int().min(1).max(50).default(10),
  similarityMetric: z.enum(["COSINE", "DOT_PRODUCT", "EUCLIDEAN"]).default("COSINE"),
  minSimilarityScore: z.number().min(0).max(1).default(0.70)
}).strict();

export const RagDensePassageRetrievalBiencoderOutputSchema = z.object({
  retrievedPassages: z.array(z.object({
    passageId: z.string(),
    content: z.string(),
    score: z.number().min(0).max(1),
    embeddingDimension: z.number().int().positive()
  })),
  retrievalLatencyMs: z.number().positive(),
  totalCandidatesScanned: z.number().int().positive()
}).strict();

export type TRagDensePassageRetrievalBiencoderInput = z.infer<typeof RagDensePassageRetrievalBiencoderInputSchema>;
export type TRagDensePassageRetrievalBiencoderOutput = z.infer<typeof RagDensePassageRetrievalBiencoderOutputSchema>;
```

## 3. Procedimento de Execução & Algoritmo
1. Converte o texto da consulta em vetor denso de 768 ou 1536 dimensões via bi-encoder de inferência.
2. Executa travessia no grafo HNSW localizando os vizinhos mais próximos no espaço vetorial.
3. Descarta candidatos cujo escore de similaridade seja inferior ao limiar mínimo estipulado.
4. Retorna as passagens ordenadas por relevância acompanhadas dos metadados de execução.

## 4. Guardrails & Invariantes de Segurança
Nunca retornar passagens com escores abaixo do limiar de similaridade para evitar injeção de ruído no contexto gerador.
