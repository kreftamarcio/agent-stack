---
name: distributed-bulk-data-shuffle-barrier
description: "Barreira de sincronização e particionamento de dados em fase de shuffle distribuído para pipelines de processamento massivo estilo MapReduce/Spark."
domain: distributed
status: unverified
source_repo: kreftamarcio/q1-agent-stack@0496f69a32d5e7500f4ab969569cdf95fbc4e4af:.agents/skills/q1-agent-stack/modules/distributed-bulk-data-shuffle-barrier/SKILL.md
license: MIT
---

# Distributed Bulk Data Shuffle Barrier

Controla a redistribuição de dados entre nós de mapeamento e redução com escrita em buffers locais e sincronização em barreira.

## 1. Gatilhos de Ativação & Recusa
- **Quando Usar:** Pipelines de agregação massiva em lote e transformações distribuídas com joins em larga escala.
- **Quando Recusar:** Pipelines de streaming de baixa latência em nível de registro individual (usar shuffle em janela contínua).

## 2. Contrato de Entrada e Saída (TypeScript / Zod)
```typescript
import { z } from "zod";

export const DistributedBulkDataShuffleBarrierInputSchema = z.object({
  stageId: z.string(),
  numPartitions: z.number().int().positive(),
  completedMappers: z.number().int().nonnegative(),
  totalMappers: z.number().int().positive()
}).strict();

export const DistributedBulkDataShuffleBarrierOutputSchema = z.object({
  barrierReached: z.boolean(),
  readyReducers: z.array(z.number().int()),
  shuffleSpillSizeBytes: z.number().int().nonnegative()
}).strict();

export type TDistributedBulkDataShuffleBarrierInput = z.infer<typeof DistributedBulkDataShuffleBarrierInputSchema>;
export type TDistributedBulkDataShuffleBarrierOutput = z.infer<typeof DistributedBulkDataShuffleBarrierOutputSchema>;
```

## 3. Procedimento de Execução & Algoritmo
1. Cada mapper particiona seus dados locais pela função de hash da chave (hash(k) % numPartitions) e grava arquivos de índice spill.
2. Quando completedMappers == totalMappers, atesta barrierReached=true.
3. Notifica os nós redutores de que os blocos de shuffle estão disponíveis para fetch remoto.
4. Redutores baixam suas partições correspondentes de todos os mappers aplicando sort-merge.

## 4. Guardrails & Invariantes de Segurança
Nenhum redutor pode iniciar execução antes que 100% dos mappers da fase anterior tenham completado e liberado a barreira.
