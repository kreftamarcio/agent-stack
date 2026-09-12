---
name: automation-bulkhead-isolated-worker-pool
description: "Isolamento de pools de trabalhadores (bulkhead pattern) para contenção de falhas entre automações críticas e secundárias."
domain: automation
status: unverified
source_repo: kreftamarcio/q1-agent-stack@aa7ea733ed4875fce085320d7b533bd724c10377:.agents/skills/q1-agent-stack/modules/automation-bulkhead-isolated-worker-pool/SKILL.md
license: MIT
---

# Automation Bulkhead Isolated Worker Pool

Segrega recursos de threads, filas e conexões em compartimentos estanques, impedindo que uma falha ou acúmulo de requisições em uma automação secundária paralise os fluxos críticos de negócio.

## 1. Gatilhos de Ativação & Recusa
- **Quando Usar:** Execução conjunta de tarefas críticas de faturamento e tarefas lentas de exportação de dados.
- **Quando Recusar:** Ambientes mono-tarefa onde todas as operações possuem idêntica criticidade.

## 2. Contrato de Entrada e Saída (TypeScript / Zod)
```typescript
import { z } from "zod";

export const AutomationBulkheadIsolatedWorkerPoolInputSchema = z.object({
  criticalPoolCapacity: z.number().int().positive().default(20),
  secondaryPoolCapacity: z.number().int().positive().default(5),
  incomingJobCategory: z.enum(['CRITICAL_BUSINESS', 'SECONDARY_REPORTING', 'MAINTENANCE_BACKGROUND'])
}).strict();

export const AutomationBulkheadIsolatedWorkerPoolOutputSchema = z.object({
  assignedPoolName: z.string(),
  poolHasAvailableSlot: z.boolean(),
  currentQueueDepthInPool: z.number().int().nonnegative(),
  circuitBreakerStatusForPool: z.enum(['HEALTHY', 'DEGRADED', 'SATURATED'])
}).strict();

export type TAutomationBulkheadIsolatedWorkerPoolInput = z.infer<typeof AutomationBulkheadIsolatedWorkerPoolInputSchema>;
export type TAutomationBulkheadIsolatedWorkerPoolOutput = z.infer<typeof AutomationBulkheadIsolatedWorkerPoolOutputSchema>;
```

## 3. Procedimento de Execução & Algoritmo
1. Categoriza a tarefa recebida de acordo com a política corporativa de criticidade de processos.
2. Encaminha a tarefa exclusivamente para o pool de recursos isolado reservado para a sua categoria.
3. Verifica se a capacidade do pool está esgotada; se estiver, aplica rejeição defensiva ou enfileiramento local.
4. Isola totalmente as métricas e falhas do pool secundário impedindo degradação do pool primário.

## 4. Guardrails & Invariantes de Segurança
Proibir que tarefas de manutenção consumam slots do pool de trabalhadores críticos de faturamento.
