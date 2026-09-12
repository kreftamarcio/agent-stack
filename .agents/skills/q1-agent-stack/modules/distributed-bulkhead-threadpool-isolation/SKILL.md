---
name: distributed-bulkhead-threadpool-isolation
description: "Isolamento de pools de execução e concorrência (Bulkhead Pattern) prevenindo que a saturação de um recurso esgote toda a capacidade do processo."
domain: distributed
status: unverified
source_repo: sheenabrantleybfl8f-png/ski@0496f69a32d5e7500f4ab969569cdf95fbc4e4af:.agents/skills/q1-agent-stack/modules/distributed-bulkhead-threadpool-isolation/SKILL.md
license: MIT
---

# Distributed Bulkhead Threadpool Isolation

Compartimentalização de chamadas de serviços externos em semáforos ou threadpools dedicados com filas de descarte estritas.

## 1. Gatilhos de Ativação & Recusa
- **Quando Usar:** Integração de múltiplos parceiros externos heterogêneos sob o mesmo serviço de gateway.
- **Quando Recusar:** Ambientes serverless stateless de invocação única onde cada função já é isolada por design do runtime.

## 2. Contrato de Entrada e Saída (TypeScript / Zod)
```typescript
import { z } from "zod";

export const DistributedBulkheadThreadpoolIsolationInputSchema = z.object({
  resourceId: z.string(),
  maxConcurrentCalls: z.number().int().positive(),
  maxQueueCapacity: z.number().int().nonnegative()
}).strict();

export const DistributedBulkheadThreadpoolIsolationOutputSchema = z.object({
  accepted: z.boolean(),
  activeCalls: z.number().int(),
  queuedCalls: z.number().int(),
  rejectedReason: z.string().nullable()
}).strict();

export type TDistributedBulkheadThreadpoolIsolationInput = z.infer<typeof DistributedBulkheadThreadpoolIsolationInputSchema>;
export type TDistributedBulkheadThreadpoolIsolationOutput = z.infer<typeof DistributedBulkheadThreadpoolIsolationOutputSchema>;
```

## 3. Procedimento de Execução & Algoritmo
1. Verifica semáforo atômico do compartimento do recurso solicitado.
2. Se activeCalls < maxConcurrentCalls, aloca slot e executa a tarefa.
3. Se ativo esgotado, enfileira até maxQueueCapacity.
4. Se fila saturada, rejeita imediatamente com erro 503 BulkheadFull sem degradar outros recursos.

## 4. Guardrails & Invariantes de Segurança
Filas de bulkhead devem ter teto rígido e timeout de permanência para evitar retenção de memória.
