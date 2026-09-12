---
name: automation-change-data-capture-outbox-publisher
description: "Publicador do padrão Transactional Outbox para garantia de entrega de eventos de banco de dados sem dual-writes."
domain: automation
status: unverified
source_repo: kreftamarcio/q1-agent-stack@aa7ea733ed4875fce085320d7b533bd724c10377:.agents/skills/q1-agent-stack/modules/automation-change-data-capture-outbox-publisher/SKILL.md
license: MIT
---

# Automation Change Data Capture Outbox Publisher

Grava eventos de negócio na tabela outbox na mesma transação atômica das entidades de domínio, lendo e despachando os eventos assincronamente para o barramento com garantia de entrega at-least-once.

## 1. Gatilhos de Ativação & Recusa
- **Quando Usar:** Publicação de eventos de domínio em microsserviços orientados a dados relacionais.
- **Quando Recusar:** Casos onde dual-write sem garantias transacionais seja tolerável.

## 2. Contrato de Entrada e Saída (TypeScript / Zod)
```typescript
import { z } from "zod";

export const AutomationChangeDataCaptureOutboxPublisherInputSchema = z.object({
  outboxTableName: z.string().default('outbox_events'),
  batchPollLimit: z.number().int().positive().default(100),
  targetMessageBroker: z.enum(['KAFKA', 'RABBITMQ', 'PUBSUB'])
}).strict();

export const AutomationChangeDataCaptureOutboxPublisherOutputSchema = z.object({
  pendingEventsFound: z.number().int().nonnegative(),
  publishedEventsCount: z.number().int().nonnegative(),
  oldestPendingEventAgeSeconds: z.number().nonnegative(),
  hasUnpublishedEvents: z.boolean()
}).strict();

export type TAutomationChangeDataCaptureOutboxPublisherInput = z.infer<typeof AutomationChangeDataCaptureOutboxPublisherInputSchema>;
export type TAutomationChangeDataCaptureOutboxPublisherOutput = z.infer<typeof AutomationChangeDataCaptureOutboxPublisherOutputSchema>;
```

## 3. Procedimento de Execução & Algoritmo
1. Consulta a tabela de outbox buscando registros não-publicados ordenados por data de criação.
2. Despacha o lote de mensagens ao broker de destino utilizando confirmação de entrega do produtor (acks=all).
3. Após a confirmação do broker, marca os registros na tabela como despachados em transação local.
4. Remove ou arquiva periodicamente registros de eventos antigos para manter a tabela leve e rápida.

## 4. Guardrails & Invariantes de Segurança
Nunca deletar ou marcar evento como publicado antes de receber o ack positivo explícito do broker.
