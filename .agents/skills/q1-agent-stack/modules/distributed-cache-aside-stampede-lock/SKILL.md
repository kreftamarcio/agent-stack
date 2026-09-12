---
name: distributed-cache-aside-stampede-lock
description: "Prevenção de efeito manada (Cache Stampede / Thundering Herd) com bloqueio distribuído leve e algoritmo de probabilidade de re-computação antecipada."
domain: distributed
status: unverified
source_repo: kreftamarcio/q1-agent-stack@0496f69a32d5e7500f4ab969569cdf95fbc4e4af:.agents/skills/q1-agent-stack/modules/distributed-cache-aside-stampede-lock/SKILL.md
license: MIT
---

# Distributed Cache Aside Stampede Lock

Impede que milhares de requisições concorrentes atinjam o banco de dados simultaneamente quando uma chave quente de cache expira.

## 1. Gatilhos de Ativação & Recusa
- **Quando Usar:** Leitura de dados populares em caches de alta concorrência sujeitos a expiração periódica.
- **Quando Recusar:** Dados de acesso esporádico ou chaves sem concorrência simultânea.

## 2. Contrato de Entrada e Saída (TypeScript / Zod)
```typescript
import { z } from "zod";

export const DistributedCacheAsideStampedeLockInputSchema = z.object({
  cacheKey: z.string(),
  ttlSeconds: z.number().int().positive(),
  betaFactor: z.number().positive().default(1.0),
  computeCostSeconds: z.number().positive()
}).strict();

export const DistributedCacheAsideStampedeLockOutputSchema = z.object({
  shouldRecompute: z.boolean(),
  lockAcquired: z.boolean(),
  dataSource: z.enum(["CACHE", "COMPUTED_FRESH", "WAIT_FOR_LOCK"])
}).strict();

export type TDistributedCacheAsideStampedeLockInput = z.infer<typeof DistributedCacheAsideStampedeLockInputSchema>;
export type TDistributedCacheAsideStampedeLockOutput = z.infer<typeof DistributedCacheAsideStampedeLockOutputSchema>;
```

## 3. Procedimento de Execução & Algoritmo
1. Lê o valor e metadados (delta de computação e tempo restante de TTL) do cache.
2. Aplica algoritmo probabilístico XFetch: se -computeCost * betaFactor * ln(random()) > tempoRestante, aciona re-computação antecipada.
3. Se expirou completamente, tenta adquirir lock distribuído atômico para a chave.
4. O nó com lock recomputa do banco e atualiza o cache; os demais aguardam ou servem dado stale temporário.

## 4. Guardrails & Invariantes de Segurança
Lock deve ter TTL curto (ex: 5 segundos) para não travar o sistema caso o nó computador sofra crash.
