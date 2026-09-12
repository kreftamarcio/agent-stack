---
name: automation-event-driven-dead-letter-requeue-worker
description: "Consumidor e reprocessador resiliente de filas de mensagens mortas (DLQ) com backoff exponencial."
domain: automation
status: unverified
source_repo: kreftamarcio/q1-agent-stack@aa7ea733ed4875fce085320d7b533bd724c10377:.agents/skills/q1-agent-stack/modules/automation-event-driven-dead-letter-requeue-worker/SKILL.md
license: MIT
---

# Automation Event Driven Dead Letter Requeue Worker

Implementa rotina controlada de reprocessamento para eventos estacionados em Dead Letter Queues, aplicando classificação de erro transitório vs definitivo antes de reinserir a mensagem na fila primária.

## 1. Gatilhos de Ativação & Recusa
- **Quando Usar:** Recuperação após indisponibilidade temporária de APIs parceiras ou quedas de conectividade.
- **Quando Recusar:** Erros definitivos de validação de schema ou payloads estruturalmente corrompidos.

## 2. Contrato de Entrada e Saída (TypeScript / Zod)
```typescript
import { z } from "zod";

export const AutomationEventDrivenDeadLetterRequeueWorkerInputSchema = z.object({
  dlqSourceQueue: z.string(),
  targetPrimaryQueue: z.string(),
  maxRequeueAttempts: z.number().int().positive().default(5),
  dryRun: z.boolean().default(false)
}).strict();

export const AutomationEventDrivenDeadLetterRequeueWorkerOutputSchema = z.object({
  requeuedEventsCount: z.number().int().nonnegative(),
  permanentlyFailedCount: z.number().int().nonnegative(),
  requeueJobId: z.string(),
  batchAuditHash: z.string()
}).strict();

export type TAutomationEventDrivenDeadLetterRequeueWorkerInput = z.infer<typeof AutomationEventDrivenDeadLetterRequeueWorkerInputSchema>;
export type TAutomationEventDrivenDeadLetterRequeueWorkerOutput = z.infer<typeof AutomationEventDrivenDeadLetterRequeueWorkerOutputSchema>;
```

## 3. Procedimento de Execução & Algoritmo
1. Conecta-se à DLQ e extrai lote de mensagens retidas inspecionando cabeçalhos de erro.
2. Classifica a causa raiz do descarte; se for erro 5xx ou timeout de rede, autoriza requeue.
3. Aplica backoff exponencial adicionando delay incremental no cabeçalho de entrega da mensagem.
4. Se o limite de retentativas for excedido, quarentena a mensagem em cold storage definitivo.

## 4. Guardrails & Invariantes de Segurança
Nunca reinserir mensagens na fila primária sem incrementar o contador de tentativas no header.
