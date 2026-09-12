---
name: rag-adaptive-k-neighbor-cutoff
description: "Ponto de corte dinâmico de vizinhos k baseado na derivada de primeira ordem dos escores de similaridade."
domain: rag
status: unverified
source_repo: kreftamarcio/q1-agent-stack@c26ff92058c4914ea9596df541685357a924a98d:.agents/skills/q1-agent-stack/modules/rag-adaptive-k-neighbor-cutoff/SKILL.md
license: MIT
---

# Rag Adaptive K Neighbor Cutoff

Em vez de retornar um Top-K fixo (ex: sempre 10), detecta a queda abrupta de escore (cotovelo da curva) e descarta os documentos subsequentes de baixa relevância.

## 1. Gatilhos de Ativação & Recusa
- **Quando Usar:** Consultas heterogêneas onde algumas perguntas têm apenas 2 respostas pertinentes e outras possuem 15 passagens relevantes.
- **Quando Recusar:** Pipelines que exigem lotes de tamanho rigorosamente estático para batching em hardware fixo.

## 2. Contrato de Entrada e Saída (TypeScript / Zod)
```typescript
import { z } from "zod";

export const RagAdaptiveKNeighborCutoffInputSchema = z.object({
  sortedSimilarityScores: z.array(z.number().min(0).max(1)).min(3),
  maxK: z.number().int().positive().default(20),
  dropoffThreshold: z.number().min(0.05).max(0.3).default(0.15)
}).strict();

export const RagAdaptiveKNeighborCutoffOutputSchema = z.object({
  optimalCutoffK: z.number().int().positive(),
  selectedScores: z.array(z.number()),
  noiseItemsExcludedCount: z.number().int().nonnegative()
}).strict();

export type TRagAdaptiveKNeighborCutoffInput = z.infer<typeof RagAdaptiveKNeighborCutoffInputSchema>;
export type TRagAdaptiveKNeighborCutoffOutput = z.infer<typeof RagAdaptiveKNeighborCutoffOutputSchema>;
```

## 3. Procedimento de Execução & Algoritmo
1. Ordena os escores de similaridade recebidos do mecanismo de busca vetorial de forma estritamente decrescente.
2. Calcula a diferença finita delta_i = score_i - score_{i+1} ao longo da lista.
3. Identifica o ponto onde delta_i excede o dropoffThreshold, caracterizando a queda de relevância factual.
4. Trunca a lista nesse ponto de corte ideal K retornando apenas o subconjunto altamente coerente.

## 4. Guardrails & Invariantes de Segurança
O corte adaptativo deve sempre preservar pelo menos 1 documento caso a lista de entrada não seja vazia.
