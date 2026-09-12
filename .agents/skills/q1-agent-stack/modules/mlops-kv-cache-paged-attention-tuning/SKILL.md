---
name: mlops-kv-cache-paged-attention-tuning
description: "Otimização de alocação de memória de KV-cache estilo PagedAttention para eliminar fragmentação externa e maximizar throughput."
domain: mlops
status: unverified
source_repo: kreftamarcio/q1-agent-stack@1b359a22266ee4cbd73ae6c7d288d726b172d417:.agents/skills/q1-agent-stack/modules/mlops-kv-cache-paged-attention-tuning/SKILL.md
license: MIT
---

# Mlops Kv Cache Paged Attention Tuning

Mapeia blocos virtuais de KV-cache para páginas de memória física não contíguas na VRAM, permitindo compartilhamento de prefixos e batching dinâmico.

## 1. Gatilhos de Ativação & Recusa
- **Quando Usar:** Engines de serving de LLMs (vLLM, TGI) com alta concorrência de requisições simultâneas.
- **Quando Recusar:** Inferência de batch estático offline sem concorrência dinâmica.

## 2. Contrato de Entrada e Saída (TypeScript / Zod)
```typescript
import { z } from "zod";

export const MlopsKvCachePagedAttentionTuningInputSchema = z.object({
  blockSize: z.number().int().min(8).max(64).default(16),
  gpuMemoryUtilization: z.number().min(0.5).max(0.98).default(0.9),
  maxNumSeqs: z.number().int().positive()
}).strict();

export const MlopsKvCachePagedAttentionTuningOutputSchema = z.object({
  totalBlocksAllocated: z.number().int().positive(),
  fragmentationRatio: z.number().min(0).max(0.1),
  throughputGainMultiplier: z.number().positive()
}).strict();

export type TMlopsKvCachePagedAttentionTuningInput = z.infer<typeof MlopsKvCachePagedAttentionTuningInputSchema>;
export type TMlopsKvCachePagedAttentionTuningOutput = z.infer<typeof MlopsKvCachePagedAttentionTuningOutputSchema>;
```

## 3. Procedimento de Execução & Algoritmo
1. Calcula a tabela de alocação de páginas de memória baseada no total de VRAM disponível.
2. Configura o tamanho ideal de bloco para balancear latência de paginação e sobrecarga de alocação.
3. Habilita o compartilhamento de páginas de cache para prompts com prefixos comuns.
4. Ajusta o escalonador preemptivo de requisições.

## 4. Guardrails & Invariantes de Segurança
A utilização de VRAM não deve ultrapassar 95% para prevenir travamento de alocação CUDA.
