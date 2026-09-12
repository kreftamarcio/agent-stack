---
name: rag-reciprocal-rank-fusion-hybrid-search
description: "Fusão de ranqueamento recíproco (RRF) combinando busca esparsa BM25 com busca vetorial densa k-NN."
domain: rag
status: unverified
source_repo: sheenabrantleybfl8f-png/ski@c26ff92058c4914ea9596df541685357a924a98d:.agents/skills/q1-agent-stack/modules/rag-reciprocal-rank-fusion-hybrid-search/SKILL.md
license: MIT
---

# Rag Reciprocal Rank Fusion Hybrid Search

Unifica as listas ordenadas de resultados de mecanismos léxicos tradicionais e vetoriais semânticos através de uma constante de suavização independente de escala.

## 1. Gatilhos de Ativação & Recusa
- **Quando Usar:** Bases de conhecimento híbridas contendo tanto documentações técnicas de texto livre quanto identificadores formais de código.
- **Quando Recusar:** Sistemas que utilizam apenas uma única modalidade de busca isolada.

## 2. Contrato de Entrada e Saída (TypeScript / Zod)
```typescript
import { z } from "zod";

export const RagReciprocalRankFusionHybridSearchInputSchema = z.object({
  bm25Ranking: z.array(z.string()).min(1),
  denseRanking: z.array(z.string()).min(1),
  smoothingConstantK: z.number().int().positive().default(60),
  topResultsLimit: z.number().int().positive().default(10)
}).strict();

export const RagReciprocalRankFusionHybridSearchOutputSchema = z.object({
  fusedRanking: z.array(z.object({
    docId: z.string(),
    rrfScore: z.number().positive(),
    sourceAppearancesCount: z.number().int().min(1).max(2)
  })),
  totalUniqueDocsEvaluated: z.number().int().positive()
}).strict();

export type TRagReciprocalRankFusionHybridSearchInput = z.infer<typeof RagReciprocalRankFusionHybridSearchInputSchema>;
export type TRagReciprocalRankFusionHybridSearchOutput = z.infer<typeof RagReciprocalRankFusionHybridSearchOutputSchema>;
```

## 3. Procedimento de Execução & Algoritmo
1. Mapeia a posição ordinal (rank) de cada documento nas listas de busca BM25 e vetorial densa.
2. Aplica para cada documento a soma ponderada: RRF_score = sum(1 / (k + rank_i)).
3. Bonifica documentos que aparecem simultaneamente em ambas as modalidades de recuperação.
4. Reordena a lista unificada e seleciona os principais candidatos consolidados.

## 4. Guardrails & Invariantes de Segurança
A constante k deve ser mantida positiva (tipicamente 60) para evitar divisões por zero ou desbalanceamentos extremos.
