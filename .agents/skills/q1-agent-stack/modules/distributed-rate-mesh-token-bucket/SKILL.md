---
name: distributed-rate-mesh-token-bucket
description: "Malha distribuída de limitação de taxa baseada em algoritmo Token Bucket com recarga contínua e sincronização atômica em memória compartilhada."
domain: distributed
status: unverified
source_repo: sheenabrantleybfl8f-png/ski@0496f69a32d5e7500f4ab969569cdf95fbc4e4af:.agents/skills/q1-agent-stack/modules/distributed-rate-mesh-token-bucket/SKILL.md
license: MIT
---

# Distributed Rate Mesh Token Bucket

Garante respeito a limites de vazão (RPS/RPM) de forma determinística entre múltiplos nós de API Gateway.

## 1. Gatilhos de Ativação & Recusa
- **Quando Usar:** Proteção de APIs públicas contra scraping abusivo e controle de consumo de APIs externas tarifadas.
- **Quando Recusar:** Cenários de processamento em batch offline onde vazão máxima desimpedida é prioritária.

## 2. Contrato de Entrada e Saída (TypeScript / Zod)
```typescript
import { z } from "zod";

export const DistributedRateMeshTokenBucketInputSchema = z.object({
  clientKey: z.string(),
  capacity: z.number().int().positive(),
  refillRatePerSec: z.number().positive(),
  cost: z.number().int().positive().default(1)
}).strict();

export const DistributedRateMeshTokenBucketOutputSchema = z.object({
  allowed: z.boolean(),
  tokensRemaining: z.number(),
  retryAfterMs: z.number().nonnegative()
}).strict();

export type TDistributedRateMeshTokenBucketInput = z.infer<typeof DistributedRateMeshTokenBucketInputSchema>;
export type TDistributedRateMeshTokenBucketOutput = z.infer<typeof DistributedRateMeshTokenBucketOutputSchema>;
```

## 3. Procedimento de Execução & Algoritmo
1. Obtém timestamp atual em nanossegundos.
2. Calcula tokens recarregados desde a última transação: tokens = min(capacity, lastTokens + deltaSec * refillRatePerSec).
3. Se tokens >= cost, subtrai cost e autoriza requisição (allowed=true).
4. Se tokens < cost, rejeita e calcula retryAfterMs exato para recarga do custo pendente.

## 4. Guardrails & Invariantes de Segurança
Operações de leitura e dedução de tokens devem ser atômicas (Lua script ou CAS).
