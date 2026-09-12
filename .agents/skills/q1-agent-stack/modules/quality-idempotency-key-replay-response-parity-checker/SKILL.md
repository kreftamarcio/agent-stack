---
name: quality-idempotency-key-replay-response-parity-checker
description: "Garantia de consistência estrita de respostas em repetições de requisições com chave de idempotência."
domain: quality
status: unverified
source_repo: sheenabrantleybfl8f-png/ski@01bf1d9429af47e19301926412b9672b1ba8a751:.agents/skills/q1-agent-stack/modules/quality-idempotency-key-replay-response-parity-checker/SKILL.md
license: MIT
---

# Quality Idempotency Key Replay Response Parity Checker

Valida se chamadas repetidas a endpoints de mutação com o mesmo cabeçalho Idempotency-Key retornam exatamente o mesmo payload da primeira chamada sem reprocessamento.

## 1. Gatilhos de Ativação & Recusa
- **Quando Usar:** APIs financeiras, endpoints de pagamento, criação de pedidos e cobranças recorrentes.
- **Quando Recusar:** Operações idempotentes por natureza como consultas HTTP GET ou HEAD.

## 2. Contrato de Entrada e Saída (TypeScript / Zod)
```typescript
import { z } from "zod";

export const QualityIdempotencyKeyReplayResponseParityCheckerInputSchema = z.object({
  endpointUrl: z.string().url(),
  requestPayload: z.record(z.unknown()),
  idempotencyKey: z.string().uuid()
}).strict();

export const QualityIdempotencyKeyReplayResponseParityCheckerOutputSchema = z.object({
  exactParityPreserved: z.boolean(),
  primaryCallResponse: z.unknown(),
  replayCallResponse: z.unknown(),
  sideEffectsReplayCount: z.number().int().nonnegative()
}).strict();

export type TQualityIdempotencyKeyReplayResponseParityCheckerInput = z.infer<typeof QualityIdempotencyKeyReplayResponseParityCheckerInputSchema>;
export type TQualityIdempotencyKeyReplayResponseParityCheckerOutput = z.infer<typeof QualityIdempotencyKeyReplayResponseParityCheckerOutputSchema>;
```

## 3. Procedimento de Execução & Algoritmo
1. Dispara a primeira requisição com o cabeçalho Idempotency-Key e armazena a resposta e o hash.
2. Dispara a segunda requisição com carga idêntica e a mesma chave de idempotência.
3. Confirma se a segunda resposta retornou os mesmos dados e código de status sem novo registro no banco.
4. Testa também o envio da mesma chave com corpo modificado, exigindo erro 422 de conflito.

## 4. Guardrails & Invariantes de Segurança
Rejeitar categoricamente o reprocessamento de transações com chaves de idempotência reutilizadas.
