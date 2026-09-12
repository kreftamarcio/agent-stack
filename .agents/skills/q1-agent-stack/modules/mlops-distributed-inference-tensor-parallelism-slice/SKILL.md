---
name: mlops-distributed-inference-tensor-parallelism-slice
description: "Fatiamento de camadas de atenção e MLP em Tensor Parallelism distribuído entre múltiplas GPUs locais conectadas via NVLink."
domain: mlops
status: unverified
source_repo: sheenabrantleybfl8f-png/ski@1b359a22266ee4cbd73ae6c7d288d726b172d417:.agents/skills/q1-agent-stack/modules/mlops-distributed-inference-tensor-parallelism-slice/SKILL.md
license: MIT
---

# Mlops Distributed Inference Tensor Parallelism Slice

Divide multiplicações de matrizes em colunas e linhas simultaneamente em N GPUs, recombinando ativações com All-Reduce para viabilizar inferência de baixa latência.

## 1. Gatilhos de Ativação & Recusa
- **Quando Usar:** Execução de modelos maiores que a memória de uma única GPU ou para reduzir o tempo por token.
- **Quando Recusar:** GPUs conectadas apenas por barramento PCIe lento sem NVLink de alta velocidade.

## 2. Contrato de Entrada e Saída (TypeScript / Zod)
```typescript
import { z } from "zod";

export const MlopsDistributedInferenceTensorParallelismSliceInputSchema = z.object({
  tensorParallelDegree: z.number().int().min(2).max(8),
  modelHiddenDim: z.number().int().positive(),
  numAttentionHeads: z.number().int().positive()
}).strict();

export const MlopsDistributedInferenceTensorParallelismSliceOutputSchema = z.object({
  headsPerGpu: z.number().int().positive(),
  matrixSliceShape: z.array(z.number().int()),
  isPartitioningValid: z.boolean()
}).strict();

export type TMlopsDistributedInferenceTensorParallelismSliceInput = z.infer<typeof MlopsDistributedInferenceTensorParallelismSliceInputSchema>;
export type TMlopsDistributedInferenceTensorParallelismSliceOutput = z.infer<typeof MlopsDistributedInferenceTensorParallelismSliceOutputSchema>;
```

## 3. Procedimento de Execução & Algoritmo
1. Valida se o número de cabeças de atenção é divisível pelo grau de paralelismo.
2. Fatia as matrizes de projeção Q, K, V por colunas entre os aceleradores.
3. Fatia a matriz de projeção de saída por linhas.
4. Insere a operação de All-Reduce coletiva após cada bloco de atenção.

## 4. Guardrails & Invariantes de Segurança
O número de cabeças de atenção deve ser estritamente divisível pelo número de GPUs alocadas.
