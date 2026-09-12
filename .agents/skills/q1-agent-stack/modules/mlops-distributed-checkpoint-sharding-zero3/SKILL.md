---
name: mlops-distributed-checkpoint-sharding-zero3
description: "Particionamento total de estados de otimizador, gradientes e parâmetros com DeepSpeed ZeRO-3 para treinamento em larga escala."
domain: mlops
status: unverified
source_repo: sheenabrantleybfl8f-png/ski@1b359a22266ee4cbd73ae6c7d288d726b172d417:.agents/skills/q1-agent-stack/modules/mlops-distributed-checkpoint-sharding-zero3/SKILL.md
license: MIT
---

# Mlops Distributed Checkpoint Sharding Zero3

Distribui uniformemente os tensores em todos os nós do cluster, realizando all-gather apenas na camada em execução para viabilizar modelos gigantes.

## 1. Gatilhos de Ativação & Recusa
- **Quando Usar:** Treinamento distribuído multi-nó de modelos com mais de 10 bilhões de parâmetros.
- **Quando Recusar:** Treinamento em uma única GPU onde o particionamento ZeRO adiciona overhead de comunicação inútil.

## 2. Contrato de Entrada e Saída (TypeScript / Zod)
```typescript
import { z } from "zod";

export const MlopsDistributedCheckpointShardingZero3InputSchema = z.object({
  totalParametersBillions: z.number().positive(),
  gpuClusterNodes: z.number().int().positive(),
  gpusPerNode: z.number().int().positive()
}).strict();

export const MlopsDistributedCheckpointShardingZero3OutputSchema = z.object({
  vramPerGpuGb: z.number().positive(),
  networkBandwidthRequiredGbps: z.number().positive(),
  zeroStageConfig: z.record(z.any())
}).strict();

export type TMlopsDistributedCheckpointShardingZero3Input = z.infer<typeof MlopsDistributedCheckpointShardingZero3InputSchema>;
export type TMlopsDistributedCheckpointShardingZero3Output = z.infer<typeof MlopsDistributedCheckpointShardingZero3OutputSchema>;
```

## 3. Procedimento de Execução & Algoritmo
1. Calcula a pegada de memória do modelo particionado em todos os aceleradores.
2. Configura a política de all-gather e reduce-scatter em ring-allreduce.
3. Habilita o offloading de estados de otimizador para a memória host (RAM) se necessário.
4. Valida a sincronização de gradientes no cluster.

## 4. Guardrails & Invariantes de Segurança
A rede entre nós deve possuir suporte a RDMA/InfiniBand para sustentar a vazão de all-gather sem estagnação.
