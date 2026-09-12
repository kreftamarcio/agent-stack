---
name: automation-fanout-batch-concurrency-limiter
description: "Limitador dinâmico de concorrência para dispersão em lote (fan-out) com alocação em pools paralelos controlados."
domain: automation
status: unverified
source_repo: kreftamarcio/q1-agent-stack@aa7ea733ed4875fce085320d7b533bd724c10377:.agents/skills/q1-agent-stack/modules/automation-fanout-batch-concurrency-limiter/SKILL.md
license: MIT
---

# Automation Fanout Batch Concurrency Limiter

Executa o processamento paralelo de grandes coleções de itens em lotes controlados com semáforo de concorrência, impedindo saturação de conexões com banco de dados ou bloqueio por taxa de API externa.

## 1. Gatilhos de Ativação & Recusa
- **Quando Usar:** Envio massivo de notificações, sincronização em lote de clientes ou migração de registros.
- **Quando Recusar:** Processamento sequencial estrito onde cada item depende da saída do item anterior.

## 2. Contrato de Entrada e Saída (TypeScript / Zod)
```typescript
import { z } from "zod";

export const AutomationFanoutBatchConcurrencyLimiterInputSchema = z.object({
  itemsCount: z.number().int().positive(),
  maxParallelWorkers: z.number().int().positive().default(10),
  batchChunkSize: z.number().int().positive().default(50),
  maxAllowedErrorsBeforeAbort: z.number().int().nonnegative().default(3)
}).strict();

export const AutomationFanoutBatchConcurrencyLimiterOutputSchema = z.object({
  computedBatchesCount: z.number().int().positive(),
  parallelWavesCount: z.number().int().positive(),
  isSafeForExecution: z.boolean(),
  concurrencySchedule: z.string()
}).strict();

export type TAutomationFanoutBatchConcurrencyLimiterInput = z.infer<typeof AutomationFanoutBatchConcurrencyLimiterInputSchema>;
export type TAutomationFanoutBatchConcurrencyLimiterOutput = z.infer<typeof AutomationFanoutBatchConcurrencyLimiterOutputSchema>;
```

## 3. Procedimento de Execução & Algoritmo
1. Divide a coleção de itens em blocos homogêneos de acordo com o tamanho do chunk configurado.
2. Inicializa o semáforo assíncrono limitando estritamente o número de workers ativos em paralelo.
3. Monitora a taxa de falha dos chunks; se ultrapassar o teto de erros permitidos, aciona cancelamento em cascata.
4. Consolida os resultados individuais emitindo relatório reconciliado de processamento completo.

## 4. Guardrails & Invariantes de Segurança
Garantir que o número de conexões simultâneas nunca exceda o limite de pool configurado.
