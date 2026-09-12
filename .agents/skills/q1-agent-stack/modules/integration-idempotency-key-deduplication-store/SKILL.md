---
name: integration-idempotency-key-deduplication-store
description: "Armazenamento e conferência de chaves de idempotência com TTL e detecção de divergência de payload em requisições duplicadas."
domain: integration
status: unverified
source_repo: kreftamarcio/q1-agent-stack@d2a5c2ad5635787568f419a5eac0d6ddc1995f2b:.agents/skills/q1-agent-stack/modules/integration-idempotency-key-deduplication-store/SKILL.md
license: MIT
---

# Integration Idempotency Key Deduplication Store

Garante que requisições de mutação repetidas (POST, PUT) com a mesma chave de idempotência retornem a resposta original sem reexecutar efeitos colaterais no banco de dados, acusando erro se o payload diferir da tentativa original.

## 1. Gatilhos de Ativação & Recusa
- **Quando Usar:** APIs de cobrança, faturamento, criação de recursos em nuvem e transações de estado financeiro.
- **Quando Recusar:** Consultas idempotentes por natureza (GET, HEAD, OPTIONS).

## 2. Contrato de Entrada e Saída (TypeScript / Zod)
```typescript
import { z } from "zod";

export const IntegrationIdempotencyKeyDeduplicationStoreInputSchema = z.object({
  idempotencyKey: z.string().min(8),
  requestPayloadHash: z.string().length(64),
  ttlSeconds: z.number().int().positive().default(86400),
  cachedRecord: z.object({ payloadHash: z.string(), responseBody: z.unknown(), statusCode: z.number() }).optional()
}).strict();

export const IntegrationIdempotencyKeyDeduplicationStoreOutputSchema = z.object({
  action: z.enum(['EXECUTE_NEW', 'RETURN_CACHED', 'REJECT_PAYLOAD_MISMATCH']),
  cachedResponse: z.unknown().optional(),
  errorMessage: z.string().optional()
}).strict();

export type TIntegrationIdempotencyKeyDeduplicationStoreInput = z.infer<typeof IntegrationIdempotencyKeyDeduplicationStoreInputSchema>;
export type TIntegrationIdempotencyKeyDeduplicationStoreOutput = z.infer<typeof IntegrationIdempotencyKeyDeduplicationStoreOutputSchema>;
```

## 3. Procedimento de Execução & Algoritmo
1. Consulta o registro da chave de idempotência no repositório de persistência temporária.
2. Se a chave não existir, reserva o registro com status em processamento e autoriza a execução primária.
3. Se a chave existir e o hash do payload for idêntico, retorna a resposta serializada original.
4. Se a chave existir mas o hash do payload divergir, rejeita a requisição com erro de conflito sem reexecução.

## 4. Guardrails & Invariantes de Segurança
A chave de idempotência deve ser isolada por tenant ou usuário autenticado para evitar colisões entre clientes distintos.
