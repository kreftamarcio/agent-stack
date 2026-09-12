---
name: mlops-gpu-memory-fragmentation-monitor
description: "Monitoramento em tempo real de alocações CUDA, fragmentação de VRAM e prevenção de falhas de Out-Of-Memory (OOM)."
domain: mlops
status: unverified
source_repo: kreftamarcio/q1-agent-stack@1b359a22266ee4cbd73ae6c7d288d726b172d417:.agents/skills/q1-agent-stack/modules/mlops-gpu-memory-fragmentation-monitor/SKILL.md
license: MIT
---

# Mlops Gpu Memory Fragmentation Monitor

Interroga o driver NVIDIA/ROCm capturando memória reservada, alocada e livre para detectar acúmulo de fragmentação de memória.

## 1. Gatilhos de Ativação & Recusa
- **Quando Usar:** Serviços de inferência e clusters de treino de longa duração sujeitos a vazamentos de tensores.
- **Quando Recusar:** Execuções em CPU padrão ou servidores sem acelerador de hardware dedicado.

## 2. Contrato de Entrada e Saída (TypeScript / Zod)
```typescript
import { z } from "zod";

export const MlopsGpuMemoryFragmentationMonitorInputSchema = z.object({
  gpuDeviceId: z.number().int().nonnegative(),
  allocatedBytes: z.number().int().nonnegative(),
  reservedBytes: z.number().int().nonnegative(),
  totalBytes: z.number().int().positive()
}).strict();

export const MlopsGpuMemoryFragmentationMonitorOutputSchema = z.object({
  fragmentationRatio: z.number().min(0).max(1),
  oomRiskLevel: z.enum(["LOW", "MODERATE", "HIGH", "CRITICAL"]),
  suggestEmptyCache: z.boolean()
}).strict();

export type TMlopsGpuMemoryFragmentationMonitorInput = z.infer<typeof MlopsGpuMemoryFragmentationMonitorInputSchema>;
export type TMlopsGpuMemoryFragmentationMonitorOutput = z.infer<typeof MlopsGpuMemoryFragmentationMonitorOutputSchema>;
```

## 3. Procedimento de Execução & Algoritmo
1. Calcula a proporção entre memória reservada e memória efetivamente alocada.
2. Mede a maior faixa de bloco livre contíguo disponível.
3. Se a fragmentação exceder o limiar seguro com risco de OOM iminente, sugere execução de limpeza de cache de alocador.
4. Dispara alerta de esgotamento de VRAM.

## 4. Guardrails & Invariantes de Segurança
Ao atingir nível crítico de OOM, novas requisições devem sofrer descarte com backpressure ou roteamento para outro nó.
