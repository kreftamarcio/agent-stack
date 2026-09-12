---
name: rag-time-weighted-vector-relevance-decay
description: "Ponderação temporal combinando similaridade de cosseno com taxa de decaimento de obsolescência de documentos."
domain: rag
status: unverified
source_repo: sheenabrantleybfl8f-png/ski@c26ff92058c4914ea9596df541685357a924a98d:.agents/skills/q1-agent-stack/modules/rag-time-weighted-vector-relevance-decay/SKILL.md
license: MIT
---

# Rag Time Weighted Vector Relevance Decay

Ajusta o score final de relevância multiplicando a similaridade semântica por um fator de decaimento baseado na idade do documento, favorecendo dados frescos.

## 1. Gatilhos de Ativação & Recusa
- **Quando Usar:** Notícias, relatórios de mercado financeiro, patches de vulnerabilidades e documentações de software com lançamentos frequentes.
- **Quando Recusar:** Textos históricos canônicos, leis consolidadas ou princípios matemáticos atemporais.

## 2. Contrato de Entrada e Saída (TypeScript / Zod)
```typescript
import { z } from "zod";

export const RagTimeWeightedVectorRelevanceDecayInputSchema = z.object({
  documentTimestampIso: z.string().datetime(),
  semanticSimilarityScore: z.number().min(0).max(1),
  halfLifeDays: z.number().positive().default(90)
}).strict();

export const RagTimeWeightedVectorRelevanceDecayOutputSchema = z.object({
  timeWeightedScore: z.number().min(0).max(1),
  ageInDays: z.number().nonnegative(),
  decayMultiplier: z.number().min(0).max(1)
}).strict();

export type TRagTimeWeightedVectorRelevanceDecayInput = z.infer<typeof RagTimeWeightedVectorRelevanceDecayInputSchema>;
export type TRagTimeWeightedVectorRelevanceDecayOutput = z.infer<typeof RagTimeWeightedVectorRelevanceDecayOutputSchema>;
```

## 3. Procedimento de Execução & Algoritmo
1. Calcula a diferença temporal em dias entre a data atual e o timestamp de publicação do documento.
2. Aplica a função de decaimento exponencial temporal: decay = exp(-0.693 * age / halfLifeDays).
3. Computa o score final ponderado: finalScore = semanticScore * (0.7 + 0.3 * decay).
4. Reordena as passagens garantindo que versões mais recentes ganhem preferência em casos de equivalência semântica.

## 4. Guardrails & Invariantes de Segurança
O decaimento temporal nunca deve zerar a relevância de um documento caso ele seja a única fonte factual disponível.
