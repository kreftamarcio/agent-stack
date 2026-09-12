---
name: distributed-dead-letter-retry-backoff
description: "Gestão e isolamento de mensagens venenosas (Poison Pills) em filas distribuídas com retentativas exponenciais, jitter e roteamento para DLQ."
domain: distributed
status: unverified
source_repo: sheenabrantleybfl8f-png/ski@0496f69a32d5e7500f4ab969569cdf95fbc4e4af:.agents/skills/q1-agent-stack/modules/distributed-dead-letter-retry-backoff/SKILL.md
license: MIT
---

# Distributed Dead Letter Retry Backoff

Evita bloqueio de filas por mensagens malformadas ou falhas permanentes de integração a jusante.

## 1. Gatilhos de Ativação & Recusa
- **Quando Usar:** Processamento de filas e streams (Kafka, RabbitMQ, SQS) onde erros transitórios devem ser retentados sem travar o pipeline.
- **Quando Recusar:** Cenários com dependência estrita de FIFO total entre diferentes partições onde paralisação é desejada.

## 2. Contrato de Entrada e Saída (TypeScript / Zod)
```typescript
import { z } from "zod";

export const DistributedDeadLetterRetryBackoffInputSchema = z.object({
  messageId: z.string(),
  attemptCount: z.number().int().positive(),
  maxRetries: z.number().int().min(1).default(3),
  baseBackoffMs: z.number().int().positive().default(1000)
}).strict();

export const DistributedDeadLetterRetryBackoffOutputSchema = z.object({
  decision: z.enum(["RETRY", "ROUTE_TO_DLQ"]),
  nextDelayMs: z.number().int().nonnegative(),
  errorClassification: z.enum(["TRANSIENT", "FATAL"])(Optional)
}).strict();

export type TDistributedDeadLetterRetryBackoffInput = z.infer<typeof DistributedDeadLetterRetryBackoffInputSchema>;
export type TDistributedDeadLetterRetryBackoffOutput = z.infer<typeof DistributedDeadLetterRetryBackoffOutputSchema>;
```

## 3. Procedimento de Execução & Algoritmo
1. Identifica a natureza da exceção lançada (transitória vs fatal de validação/schema).
2. Se a exceção for fatal ou attemptCount >= maxRetries, desvia a mensagem para a Dead Letter Queue (DLQ).
3. Se for transitória e attemptCount < maxRetries, calcula backoff exponencial com jitter aleatório: delay = baseBackoff * 2^attempt + randomJitter.
4. Re-enfileira na fila de retry atrasado sem bloquear os demais consumidores.

## 4. Guardrails & Invariantes de Segurança
Mensagens na DLQ devem conter cabeçalhos com o stack trace completo e timestamp da falha para auditoria.
