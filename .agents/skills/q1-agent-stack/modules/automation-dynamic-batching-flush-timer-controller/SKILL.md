---
name: automation-dynamic-batching-flush-timer-controller
description: "Controlador de agrupamento em lotes (batching) com gatilho duplo por tamanho de lote e temporizador de expiração."
domain: automation
status: unverified
source_repo: kreftamarcio/q1-agent-stack@aa7ea733ed4875fce085320d7b533bd724c10377:.agents/skills/q1-agent-stack/modules/automation-dynamic-batching-flush-timer-controller/SKILL.md
license: MIT
---

# Automation Dynamic Batching Flush Timer Controller

Acumula mensagens em buffer agrupando-as em uma única requisição em massa para a API ou banco, disparando o envio assim que o lote atinge o tamanho máximo ou o timer de descarga é atingido.

## 1. Gatilhos de Ativação & Recusa
- **Quando Usar:** Inserções volumosas no Elasticsearch, BigQuery, ClickHouse ou disparo de notificações em lote.
- **Quando Recusar:** Requisições que exigem processamento estritamente imediato com zero milissegundos de delay.

## 2. Contrato de Entrada e Saída (TypeScript / Zod)
```typescript
import { z } from "zod";

export const AutomationDynamicBatchingFlushTimerControllerInputSchema = z.object({
  currentBufferedItemsCount: z.number().int().nonnegative(),
  maxBatchSize: z.number().int().positive().default(100),
  elapsedTimeSinceFirstItemMs: z.number().nonnegative(),
  maxFlushDelayMs: z.number().positive().default(500)
}).strict();

export const AutomationDynamicBatchingFlushTimerControllerOutputSchema = z.object({
  shouldFlushNow: z.boolean(),
  flushTriggerReason: z.enum(['MAX_SIZE_REACHED', 'TIMER_EXPIRED', 'HOLD_BUFFER']),
  batchSizeToFlush: z.number().int().nonnegative()
}).strict();

export type TAutomationDynamicBatchingFlushTimerControllerInput = z.infer<typeof AutomationDynamicBatchingFlushTimerControllerInputSchema>;
export type TAutomationDynamicBatchingFlushTimerControllerOutput = z.infer<typeof AutomationDynamicBatchingFlushTimerControllerOutputSchema>;
```

## 3. Procedimento de Execução & Algoritmo
1. Verifica se a quantidade de itens no buffer atingiu ou superou o tamanho máximo de lote estabelecido.
2. Caso não tenha atingido, avalia se o tempo desde o primeiro item no buffer ultrapassou o timer de descarga.
3. Se qualquer uma das condições for satisfeita, autoriza a descarga imediata do lote para o destino.
4. Reinicializa os contadores e o timer do buffer preparando o controlador para a próxima rodada.

## 4. Guardrails & Invariantes de Segurança
Nunca reter itens no buffer por tempo superior ao maxFlushDelayMs configurado.
