---
name: rag-cross-encoder-reranker-transformer
description: "Re-ranqueamento em estágio tardio via cross-encoder transformer pontuando conjuntamente a consulta e o candidato."
domain: rag
status: unverified
source_repo: kreftamarcio/q1-agent-stack@c26ff92058c4914ea9596df541685357a924a98d:.agents/skills/q1-agent-stack/modules/rag-cross-encoder-reranker-transformer/SKILL.md
license: MIT
---

# Rag Cross Encoder Reranker Transformer

Alimenta a concatenação exata da consulta e do documento em um modelo de atenção completa para reavaliar os top-50 candidatos retornados pelo estágio de busca rápida.

## 1. Gatilhos de Ativação & Recusa
- **Quando Usar:** Fase final de refinamento de pipelines RAG de alta precisão onde a ordem dos top-5 documentos impacta a resposta do agente.
- **Quando Recusar:** Varredura inicial em milhões de documentos brutos devido ao custo computacional quadrático O(n^2).

## 2. Contrato de Entrada e Saída (TypeScript / Zod)
```typescript
import { z } from "zod";

export const RagCrossEncoderRerankerTransformerInputSchema = z.object({
  query: z.string(),
  candidateSnippets: z.array(z.object({
    id: z.string(),
    text: z.string()
  })).min(2),
  topN: z.number().int().positive().default(5)
}).strict();

export const RagCrossEncoderRerankerTransformerOutputSchema = z.object({
  rerankedSnippets: z.array(z.object({
    id: z.string(),
    crossEncoderScore: z.number(),
    rankDifference: z.number().int()
  })),
  rerankingTimeMs: z.number().positive()
}).strict();

export type TRagCrossEncoderRerankerTransformerInput = z.infer<typeof RagCrossEncoderRerankerTransformerInputSchema>;
export type TRagCrossEncoderRerankerTransformerOutput = z.infer<typeof RagCrossEncoderRerankerTransformerOutputSchema>;
```

## 3. Procedimento de Execução & Algoritmo
1. Concatena a consulta com cada trecho de documento candidato no formato '[CLS] query [SEP] passage [SEP]'.
2. Executa inferência em lote no modelo cross-encoder calculando a probabilidade de relevância direta.
3. Ordena os candidatos com base na pontuação de classificação profunda de relevância mútua.
4. Seleciona os Top-N melhores documentos descartando os demais da janela de contexto final.

## 4. Guardrails & Invariantes de Segurança
Não re-ranquear listas maiores que 100 candidatos por estágio para não comprometer o orçamento de latência do sistema.
