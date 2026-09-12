---
name: integration-distributed-saga-compensating-orchestrator
description: "Orquestração de transações distribuídas (Saga) com execução de ações compensatórias em caso de falha."
domain: integration
status: unverified
source_repo: sheenabrantleybfl8f-png/ski@d2a5c2ad5635787568f419a5eac0d6ddc1995f2b:.agents/skills/q1-agent-stack/modules/integration-distributed-saga-compensating-orchestrator/SKILL.md
license: MIT
---

# Integration Distributed Saga Compensating Orchestrator

Coordena uma sequência de operações de integração entre múltiplos serviços externos, mantendo histórico de passos executados para acionar rotinas de reversão (compensação) caso algum passo intermediário falhe.

## 1. Gatilhos de Ativação & Recusa
- **Quando Usar:** Fluxos de transação complexos envolvendo múltiplos provedores (ex: reserva de hotel, voo e pagamento).
- **Quando Recusar:** Operações simples contidas em um único microsserviço ou banco de dados relacional com transação ACID nativa.

## 2. Contrato de Entrada e Saída (TypeScript / Zod)
```typescript
import { z } from "zod";

export const IntegrationDistributedSagaCompensatingOrchestratorInputSchema = z.object({
  sagaWorkflowSteps: z.array(z.object({
    stepName: z.string(),
    executeAction: z.string(),
    compensateAction: z.string()
  })),
  currentFailingStepIndex: z.number().int().optional()
}).strict();

export const IntegrationDistributedSagaCompensatingOrchestratorOutputSchema = z.object({
  sagaStatus: z.enum(['SUCCESS', 'COMPENSATED', 'COMPENSATION_FAILED']),
  executedStepsCount: z.number().int().nonnegative(),
  compensatedStepsCount: z.number().int().nonnegative()
}).strict();

export type TIntegrationDistributedSagaCompensatingOrchestratorInput = z.infer<typeof IntegrationDistributedSagaCompensatingOrchestratorInputSchema>;
export type TIntegrationDistributedSagaCompensatingOrchestratorOutput = z.infer<typeof IntegrationDistributedSagaCompensatingOrchestratorOutputSchema>;
```

## 3. Procedimento de Execução & Algoritmo
1. Executa ordenadamente cada passo do fluxo de integração registrando o sucesso da operação.
2. Em caso de falha irreparável em um passo intermediário, interrompe o fluxo progressivo imediatamente.
3. Aciona as ações compensatórias dos passos anteriores na ordem cronológica inversa (LIFO).
4. Conclui a Saga reportando se o estado de consistência eventual foi restabelecido com sucesso.

## 4. Guardrails & Invariantes de Segurança
As ações compensatórias devem ser desenhadas para serem idempotentes e tolerantes a retentativas repetidas.
