---
name: integration-webhook-fanout-parallel-dispatcher
description: "Despacho concorrente de notificações webhook para múltiplos assinantes com isolamento de falhas por endpoint."
domain: integration
status: unverified
source_repo: sheenabrantleybfl8f-png/ski@d2a5c2ad5635787568f419a5eac0d6ddc1995f2b:.agents/skills/q1-agent-stack/modules/integration-webhook-fanout-parallel-dispatcher/SKILL.md
license: MIT
---

# Integration Webhook Fanout Parallel Dispatcher

Distribui eventos de integração para múltiplos destinos registrados paralelamente, garantindo que o atraso ou a falha de um assinante específico não comprometa nem retarde o envio aos demais receptores.

## 1. Gatilhos de Ativação & Recusa
- **Quando Usar:** Plataformas de eventos abertos que notificam múltiplos clientes corporativos sobre o mesmo evento de negócio.
- **Quando Recusar:** Comunicação ponto-a-ponto com destino único sem necessidade de difusão de mensagens.

## 2. Contrato de Entrada e Saída (TypeScript / Zod)
```typescript
import { z } from "zod";

export const IntegrationWebhookFanoutParallelDispatcherInputSchema = z.object({
  eventPayload: z.record(z.unknown()),
  subscriberEndpoints: z.array(z.string().url()),
  timeoutPerSubscriberMs: z.number().int().positive().default(3000)
}).strict();

export const IntegrationWebhookFanoutParallelDispatcherOutputSchema = z.object({
  successfulDeliveriesCount: z.number().int().nonnegative(),
  failedDeliveriesCount: z.number().int().nonnegative(),
  deliverySummary: z.array(z.object({ endpoint: z.string(), status: z.string(), latencyMs: z.number() }))
}).strict();

export type TIntegrationWebhookFanoutParallelDispatcherInput = z.infer<typeof IntegrationWebhookFanoutParallelDispatcherInputSchema>;
export type TIntegrationWebhookFanoutParallelDispatcherOutput = z.infer<typeof IntegrationWebhookFanoutParallelDispatcherOutputSchema>;
```

## 3. Procedimento de Execução & Algoritmo
1. Clona o envelope do evento associando as assinaturas específicas para a chave de cada assinante.
2. Dispara requisições HTTP paralelas utilizando mecanismo Promise.allSettled ou filas segregadas.
3. Registra os códigos de status e a latência de cada destino de forma independente.
4. Encaminha falhas para filas de retentativa com backoff individualizado sem impactar assinantes saudáveis.

## 4. Guardrails & Invariantes de Segurança
Aplicar timeout agressivo por assinante para evitar que um servidor remoto lento monopolize conexões do dispatcher.
