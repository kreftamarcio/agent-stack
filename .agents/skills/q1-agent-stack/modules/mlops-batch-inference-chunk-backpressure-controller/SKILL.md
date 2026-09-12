---
name: mlops-batch-inference-chunk-backpressure-controller
description: "Controle dinâmico de backpressure e particionamento em lotes para pipelines de inferência massiva em lote."
domain: mlops
status: unverified
source_repo: sheenabrantleybfl8f-png/ski@1b359a22266ee4cbd73ae6c7d288d726b172d417:.agents/skills/q1-agent-stack/modules/mlops-batch-inference-chunk-backpressure-controller/SKILL.md
license: MIT
---

# Mlops Batch Inference Chunk Backpressure Controller

Modula dinamicamente a taxa de envio de registros para o cluster de GPUs monitorando a latência de fila e temperatura dos aceleradores.

## 1. Gatilhos de Ativação & Recusa
- **Quando Usar:** Pipelines ETL de enriquecimento em larga escala com milhões de registros diários.
- **Quando Recusar:** APIs síncronas de atendimento pontual em tempo real.

## 2. Contrato de Entrada e Saída (TypeScript / Zod)
```typescript
import { z } from "zod";

export const MlopsBatchInferenceChunkBackpressureControllerInputSchema = z.object({
  totalRecordsCount: z.number().int().positive(),
  currentQueueDepth: z.number().int().nonnegative(),
  maxAllowedLatencyMs: z.number().int().positive()
}).strict();

export const MlopsBatchInferenceChunkBackpressureControllerOutputSchema = z.object({
  recommendedChunkSize: z.number().int().positive(),
  throttleSleepMs: z.number().int().nonnegative(),
  isThrottled: z.boolean()
}).strict();

export type TMlopsBatchInferenceChunkBackpressureControllerInput = z.infer<typeof MlopsBatchInferenceChunkBackpressureControllerInputSchema>;
export type TMlopsBatchInferenceChunkBackpressureControllerOutput = z.infer<typeof MlopsBatchInferenceChunkBackpressureControllerOutputSchema>;
```

## 3. Procedimento de Execução & Algoritmo
1. Mede a taxa de esvaziamento da fila de inferência.
2. Se a latência média ultrapassar o teto tolerável, reduz o tamanho do lote e aplica atraso adaptativo.
3. Se o cluster apresentar folga de VRAM e vazão estável, expande gradualmente o chunk.
4. Mantém a taxa de processamento no ponto ideal de saturação térmica.

## 4. Guardrails & Invariantes de Segurança
O controlador nunca deve enfileirar mais registros do que o limite seguro de memória RAM do nó orquestrador.
