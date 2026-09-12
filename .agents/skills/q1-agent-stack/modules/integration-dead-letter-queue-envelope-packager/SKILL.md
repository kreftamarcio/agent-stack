---
name: integration-dead-letter-queue-envelope-packager
description: "Encapsulamento padronizado de mensagens de integração com falha em envelopes com metadados de diagnóstico para fila de descarte (DLQ)."
domain: integration
status: unverified
source_repo: sheenabrantleybfl8f-png/ski@d2a5c2ad5635787568f419a5eac0d6ddc1995f2b:.agents/skills/q1-agent-stack/modules/integration-dead-letter-queue-envelope-packager/SKILL.md
license: MIT
---

# Integration Dead Letter Queue Envelope Packager

Empacota eventos rejeitados ou não entregues após esgotamento de retentativas em uma estrutura rica contendo histórico de exceções, pilha de chamadas, identificador de rastreamento e carimbo de tempo para inspeção posterior.

## 1. Gatilhos de Ativação & Recusa
- **Quando Usar:** Pipelines de integração assíncronos baseados em RabbitMQ, Apache Kafka, AWS SQS ou Google Pub/Sub.
- **Quando Recusar:** Transações síncronas em que a resposta de falha imediata deva ser propagada ao chamador.

## 2. Contrato de Entrada e Saída (TypeScript / Zod)
```typescript
import { z } from "zod";

export const IntegrationDeadLetterQueueEnvelopePackagerInputSchema = z.object({
  originalMessagePayload: z.record(z.unknown()),
  failureReason: z.string(),
  exceptionStackTrace: z.string().optional(),
  attemptCount: z.number().int().positive(),
  correlationId: z.string()
}).strict();

export const IntegrationDeadLetterQueueEnvelopePackagerOutputSchema = z.object({
  dlqEnvelope: z.object({
    envelopeVersion: z.string(),
    deadLetteredAt: z.string(),
    correlationId: z.string(),
    attemptCount: z.number(),
    errorContext: z.object({ reason: z.string(), stack: z.string().optional() }),
    payload: z.record(z.unknown())
  })
}).strict();

export type TIntegrationDeadLetterQueueEnvelopePackagerInput = z.infer<typeof IntegrationDeadLetterQueueEnvelopePackagerInputSchema>;
export type TIntegrationDeadLetterQueueEnvelopePackagerOutput = z.infer<typeof IntegrationDeadLetterQueueEnvelopePackagerOutputSchema>;
```

## 3. Procedimento de Execução & Algoritmo
1. Captura o payload original rejeitado e as informações contextuais da exceção disparada.
2. Formata o envelope canônico com metadados de rastreabilidade e versão de esquema.
3. Registra a contagem definitiva de tentativas realizadas antes do encaminhamento para a DLQ.
4. Publica o envelope no tópico de descarte preservando a integridade dos dados originais.

## 4. Guardrails & Invariantes de Segurança
Garantir que a publicação no DLQ nunca gere novas falhas em cadeia; utilizar fallback em disco em caso de pane na mensageria.
