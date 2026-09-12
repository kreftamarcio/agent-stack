---
name: distributed-idempotency-dedup-barrier
description: "Barreira de deduplicação e garantia de idempotência com chave única, expiração por TTL e cache de resposta para retentativas de rede."
domain: distributed
status: unverified
source_repo: kreftamarcio/q1-agent-stack@0496f69a32d5e7500f4ab969569cdf95fbc4e4af:.agents/skills/q1-agent-stack/modules/distributed-idempotency-dedup-barrier/SKILL.md
license: MIT
---

# Distributed Idempotency Dedup Barrier

Intercepta requisições com chave de idempotência no header (Idempotency-Key), evitando execução duplicada de operações de escrita.

## 1. Gatilhos de Ativação & Recusa
- **Quando Usar:** Endpoints HTTP POST de cobrança, transferência e mutações de estado expostos a retries de clientes.
- **Quando Recusar:** Requisições HTTP GET/HEAD ou operações inerentemente idempotentes por natureza (PUT com payload completo).

## 2. Contrato de Entrada e Saída (TypeScript / Zod)
```typescript
import { z } from "zod";

export const DistributedIdempotencyDedupBarrierInputSchema = z.object({
  idempotencyKey: z.string().min(16),
  clientId: z.string(),
  requestPayloadHash: z.string().regex(/^[0-9a-f]{64}$/),
  ttlSeconds: z.number().int().positive().default(86400)
}).strict();

export const DistributedIdempotencyDedupBarrierOutputSchema = z.object({
  action: z.enum(["EXECUTE", "RETURN_CACHED", "CONFLICT_IN_FLIGHT"]),
  cachedResponse: z.record(z.any()).nullable()
}).strict();

export type TDistributedIdempotencyDedupBarrierInput = z.infer<typeof DistributedIdempotencyDedupBarrierInputSchema>;
export type TDistributedIdempotencyDedupBarrierOutput = z.infer<typeof DistributedIdempotencyDedupBarrierOutputSchema>;
```

## 3. Procedimento de Execução & Algoritmo
1. Executa operação atômica de inserção da idempotencyKey em storage centralizado (SET NX com TTL).
2. Se inserção for bem-sucedida, retorna 'EXECUTE' e libera o processamento.
3. Se a chave já existir com status 'IN_PROGRESS', retorna 'CONFLICT_IN_FLIGHT' (HTTP 409).
4. Se já estiver concluída com mesmo hash de payload, retorna 'RETURN_CACHED' com a resposta original.

## 4. Guardrails & Invariantes de Segurança
Se a requisição atual tiver a mesma chave mas payload diferente, deve rejeitar com erro de divergência (HTTP 422).
