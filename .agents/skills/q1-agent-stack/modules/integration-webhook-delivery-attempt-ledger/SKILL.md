---
name: integration-webhook-delivery-attempt-ledger
description: "Livro-razão auditável de tentativas de entrega de webhooks com registro de latência, códigos de status e hashes."
domain: integration
status: unverified
source_repo: sheenabrantleybfl8f-png/ski@d2a5c2ad5635787568f419a5eac0d6ddc1995f2b:.agents/skills/q1-agent-stack/modules/integration-webhook-delivery-attempt-ledger/SKILL.md
license: MIT
---

# Integration Webhook Delivery Attempt Ledger

Mantém um histórico criptograficamente auditável de cada disparo de webhook enviado para clientes, registrando carimbo de tempo, código de status HTTP, tempo de resposta e hash do payload para suporte e governança.

## 1. Gatilhos de Ativação & Recusa
- **Quando Usar:** Sistemas corporativos que emitem eventos críticos de cobrança, compliance ou segurança para clientes terceiros.
- **Quando Recusar:** Envio de telemetria efêmera de métricas com retenção em memória sem necessidade de auditoria.

## 2. Contrato de Entrada e Saída (TypeScript / Zod)
```typescript
import { z } from "zod";

export const IntegrationWebhookDeliveryAttemptLedgerInputSchema = z.object({
  webhookId: z.string(),
  attemptNumber: z.number().int().positive(),
  httpStatusCode: z.number().int(),
  latencyDurationMs: z.number().int().positive(),
  payloadContentHash: z.string().length(64)
}).strict();

export const IntegrationWebhookDeliveryAttemptLedgerOutputSchema = z.object({
  ledgerRecordId: z.string(),
  auditEntrySaved: z.boolean(),
  isFinalState: z.boolean()
}).strict();

export type TIntegrationWebhookDeliveryAttemptLedgerInput = z.infer<typeof IntegrationWebhookDeliveryAttemptLedgerInputSchema>;
export type TIntegrationWebhookDeliveryAttemptLedgerOutput = z.infer<typeof IntegrationWebhookDeliveryAttemptLedgerOutputSchema>;
```

## 3. Procedimento de Execução & Algoritmo
1. Coleta os metadados de execução da tentativa de envio do webhook recém-concluída.
2. Estrutura o registro de auditoria imutável incluindo status HTTP e latência medida.
3. Persiste o registro no livro-razão de entregas associando-o ao ID do assinante e do evento.
4. Determina se a entrega foi bem-sucedida ou se uma nova tentativa deve ser programada.

## 4. Guardrails & Invariantes de Segurança
Nunca armazenar dados de cartão de crédito ou dados pessoais não criptografados no livro-razão de entregas.
