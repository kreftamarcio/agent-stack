---
name: integration-webhook-event-deduplication-filter
description: "Filtragem determinística de eventos de webhook duplicados com base em ID e carimbo de tempo com janela de retenção."
domain: integration
status: unverified
source_repo: kreftamarcio/q1-agent-stack@d2a5c2ad5635787568f419a5eac0d6ddc1995f2b:.agents/skills/q1-agent-stack/modules/integration-webhook-event-deduplication-filter/SKILL.md
license: MIT
---

# Integration Webhook Event Deduplication Filter

Garante o processamento idempotente de notificações de terceiros que utilizem semântica at-least-once, retendo chaves recentemente processadas em memória ou cache rápido para descartar réplicas desnecessárias.

## 1. Gatilhos de Ativação & Recusa
- **Quando Usar:** Endpoints receptores de webhooks do GitHub, Stripe, Shopify ou Slack com tolerância a envios repetidos.
- **Quando Recusar:** Fluxos em que o mesmo ID de mensagem represente atualizações incrementais com estado distinto.

## 2. Contrato de Entrada e Saída (TypeScript / Zod)
```typescript
import { z } from "zod";

export const IntegrationWebhookEventDeduplicationFilterInputSchema = z.object({
  eventId: z.string(),
  eventTimestamp: z.number().int(),
  cacheTtlSeconds: z.number().int().positive().default(3600)
}).strict();

export const IntegrationWebhookEventDeduplicationFilterOutputSchema = z.object({
  isDuplicate: z.boolean(),
  action: z.enum(['PROCESS_EVENT', 'DROP_DUPLICATE']),
  loggedAuditEntry: z.string()
}).strict();

export type TIntegrationWebhookEventDeduplicationFilterInput = z.infer<typeof IntegrationWebhookEventDeduplicationFilterInputSchema>;
export type TIntegrationWebhookEventDeduplicationFilterOutput = z.infer<typeof IntegrationWebhookEventDeduplicationFilterOutputSchema>;
```

## 3. Procedimento de Execução & Algoritmo
1. Computa a chave unificada de unicidade combinando a origem do serviço e o identificador do evento.
2. Verifica se a chave encontra-se ativa no repositório de cache de dedupicação.
3. Se presente, registra o descarte da duplicata e retorna status de sucesso para cessar retentativas do emissor.
4. Se ausente, grava a chave com validade TTL e encaminha o evento para os manipuladores de negócio.

## 4. Guardrails & Invariantes de Segurança
Sempre devolver status HTTP 200/204 para eventos duplicados, evitando que o provedor externo repita indefinidamente.
