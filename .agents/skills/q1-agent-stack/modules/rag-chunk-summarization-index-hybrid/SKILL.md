---
name: rag-chunk-summarization-index-hybrid
description: "Estrutura de índice dual combinando vetores de resumos de alto nível com ponteiros para passagens detalhadas."
domain: rag
status: unverified
source_repo: sheenabrantleybfl8f-png/ski@c26ff92058c4914ea9596df541685357a924a98d:.agents/skills/q1-agent-stack/modules/rag-chunk-summarization-index-hybrid/SKILL.md
license: MIT
---

# Rag Chunk Summarization Index Hybrid

Indexa vetorialmente apenas resumos concisos e densos de cada capítulo ou módulo, recuperando o texto detalhado integral somente quando o resumo casa na busca.

## 1. Gatilhos de Ativação & Recusa
- **Quando Usar:** Grandes bases de manuais técnicos onde a redundância de texto longo diminui a precisão da busca vetorial direta.
- **Quando Recusar:** Bases de dados pequenas com parágrafos já atômicos e concisos.

## 2. Contrato de Entrada e Saída (TypeScript / Zod)
```typescript
import { z } from "zod";

export const RagChunkSummarizationIndexHybridInputSchema = z.object({
  documentSections: z.array(z.object({
    sectionId: z.string(),
    fullContent: z.string(),
    abstractSummary: z.string()
  })).min(1)
}).strict();

export const RagChunkSummarizationIndexHybridOutputSchema = z.object({
  summariesIndexedCount: z.number().int().positive(),
  detailedPassagesLinkedCount: z.number().int().positive(),
  hybridIndexReady: z.literal(true)
}).strict();

export type TRagChunkSummarizationIndexHybridInput = z.infer<typeof RagChunkSummarizationIndexHybridInputSchema>;
export type TRagChunkSummarizationIndexHybridOutput = z.infer<typeof RagChunkSummarizationIndexHybridOutputSchema>;
```

## 3. Procedimento de Execução & Algoritmo
1. Gera representações vetoriais sobre os resumos abstratos de cada seção.
2. Armazena no índice vetorial os resumos associados ao identificador da passagem detalhada correspondente.
3. Na recuperação, efetua a busca semântica exclusivamente nos resumos sintéticos.
4. Ao identificar os top resumos, carrega as passagens detalhadas associadas entregando profundidade máxima ao modelo.

## 4. Guardrails & Invariantes de Segurança
Resumos devem ser gerados de forma determinística e validados contra o conteúdo detalhado original.
