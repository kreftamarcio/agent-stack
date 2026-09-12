---
name: context-episodic-memory-vector-indexer
description: "Indexação e recuperação determinística de episódios de interação passada com pontuação de relevância RFI."
domain: context
status: unverified
source_repo: sheenabrantleybfl8f-png/ski@ce3c5c2a386bafedd05ab1500a5a18ed8aed3a18:.agents/skills/q1-agent-stack/modules/context-episodic-memory-vector-indexer/SKILL.md
license: MIT
---

# Context Episodic Memory Vector Indexer

Armazena resumos estruturados de interações anteriores indexados por vetor semântico e metadados temporais, recuperando precedentes úteis sob demanda.

## 1. Gatilhos de Ativação & Recusa
- **Quando Usar:** Assistentes contínuos de desenvolvimento que precisam recordar soluções de bugs aplicadas em semanas anteriores.
- **Quando Recusar:** Pipelines de processamento de dados descartáveis sem continuidade de longo prazo.

## 2. Contrato de Entrada e Saída (TypeScript / Zod)
```typescript
import { z } from "zod";

export const ContextEpisodicMemoryVectorIndexerInputSchema = z.object({
  currentProblemDescription: z.string(),
  maxEpisodesToRetrieve: z.number().int().min(1).max(10).default(3),
  minRelevanceScore: z.number().min(0).max(1).default(0.75)
}).strict();

export const ContextEpisodicMemoryVectorIndexerOutputSchema = z.object({
  retrievedEpisodes: z.array(z.object({
    episodeId: z.string(),
    taskSummary: z.string(),
    solutionApplied: z.string(),
    rfiScore: z.number()
  })),
  retrievalConfidence: z.number().min(0).max(1)
}).strict();

export type TContextEpisodicMemoryVectorIndexerInput = z.infer<typeof ContextEpisodicMemoryVectorIndexerInputSchema>;
export type TContextEpisodicMemoryVectorIndexerOutput = z.infer<typeof ContextEpisodicMemoryVectorIndexerOutputSchema>;
```

## 3. Procedimento de Execução & Algoritmo
1. Gera representação vetorial densa da descrição do problema atual.
2. Executa busca aproximada (k-NN) na base de episódios passados.
3. Aplica fórmula de re-classificação RFI combinando similaridade semântica, recência e frequência de citação.
4. Seleciona os top-K episódios e formata como exemplos poucos-tiros (few-shot) no contexto.

## 4. Guardrails & Invariantes de Segurança
Episódios históricos que foram refutados ou que resultaram em rollback devem ser descartados ou marcados com alerta negativo.
