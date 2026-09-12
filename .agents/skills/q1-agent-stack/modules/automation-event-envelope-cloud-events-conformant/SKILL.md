---
name: automation-event-envelope-cloud-events-conformant
description: "Empacotador e validador de envelopes de eventos em total conformidade com a especificação CloudEvents v1.0."
domain: automation
status: unverified
source_repo: kreftamarcio/q1-agent-stack@aa7ea733ed4875fce085320d7b533bd724c10377:.agents/skills/q1-agent-stack/modules/automation-event-envelope-cloud-events-conformant/SKILL.md
license: MIT
---

# Automation Event Envelope Cloud Events Conformant

Padroniza metadados contextuais de eventos (id, source, specversion, type, datacontenttype, time) desacoplando a camada de transporte de eventos da carga de dados da aplicação em arquiteturas EDA.

## 1. Gatilhos de Ativação & Recusa
- **Quando Usar:** Comunicação entre microsserviços, barramentos de eventos (Kafka, EventBridge, RabbitMQ) e webhooks.
- **Quando Recusar:** Pipelines de alto throughput de telemetria binária onde overhead de JSON é restritivo.

## 2. Contrato de Entrada e Saída (TypeScript / Zod)
```typescript
import { z } from "zod";

export const AutomationEventEnvelopeCloudEventsConformantInputSchema = z.object({
  eventType: z.string(),
  eventSourceUri: z.string(),
  eventData: z.record(z.unknown()),
  idempotencyUuid: z.string().optional()
}).strict();

export const AutomationEventEnvelopeCloudEventsConformantOutputSchema = z.object({
  cloudEventEnvelope: z.object({
    specversion: z.literal('1.0'),
    id: z.string(),
    source: z.string(),
    type: z.string(),
    time: z.string(),
    datacontenttype: z.string(),
    data: z.record(z.unknown())
  }),
  envelopeHash: z.string()
}).strict();

export type TAutomationEventEnvelopeCloudEventsConformantInput = z.infer<typeof AutomationEventEnvelopeCloudEventsConformantInputSchema>;
export type TAutomationEventEnvelopeCloudEventsConformantOutput = z.infer<typeof AutomationEventEnvelopeCloudEventsConformantOutputSchema>;
```

## 3. Procedimento de Execução & Algoritmo
1. Cria identificador único universal (UUID v4) caso não seja fornecido ID de idempotência prévio.
2. Atribui o timestamp UTC atual no padrão ISO 8601 estrito à propriedade time do CloudEvent.
3. Monta o envelope unificado garantindo a integridade dos atributos de contexto requeridos pela norma.
4. Calcula o digest SHA-256 do envelope para permitir verificação de não-adulteração em trânsito.

## 4. Guardrails & Invariantes de Segurança
Proibir que propriedades customizadas colidam com atributos reservados pela norma CloudEvents.
