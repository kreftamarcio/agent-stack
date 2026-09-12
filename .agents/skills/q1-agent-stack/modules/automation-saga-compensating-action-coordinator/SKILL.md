---
name: automation-saga-compensating-action-coordinator
description: "Coordenador de padrão Saga orquestrado com execução sequencial reversa de ações compensatórias em falha."
domain: automation
status: unverified
source_repo: kreftamarcio/q1-agent-stack@aa7ea733ed4875fce085320d7b533bd724c10377:.agents/skills/q1-agent-stack/modules/automation-saga-compensating-action-coordinator/SKILL.md
license: MIT
---

# Automation Saga Compensating Action Coordinator

Gerencia transações distribuídas entre microsserviços autônomos sem bloqueio distribuído de duas fases (2PC), desfazendo etapas bem-sucedidas em ordem inversa caso uma etapa intermediária falhe.

## 1. Gatilhos de Ativação & Recusa
- **Quando Usar:** Processos multi-etapa que abrangem múltiplos bancos de dados ou serviços independentes.
- **Quando Recusar:** Transações executadas dentro de uma única base de dados relacional com suporte nativo a ACID.

## 2. Contrato de Entrada e Saída (TypeScript / Zod)
```typescript
import { z } from "zod";

export const AutomationSagaCompensatingActionCoordinatorInputSchema = z.object({
  sagaIdentifier: z.string(),
  completedSteps: z.array(z.object({ stepName: z.string(), rollbackAction: z.string(), context: z.record(z.unknown()) })),
  failedStepName: z.string(),
  failureReason: z.string()
}).strict();

export const AutomationSagaCompensatingActionCoordinatorOutputSchema = z.object({
  allCompensationsSuccessful: z.boolean(),
  executedRollbacks: z.array(z.string()),
  sagaStatus: z.enum(['COMPENSATED', 'PARTIALLY_COMPENSATED', 'MANUAL_INTERVENTION_REQUIRED'])
}).strict();

export type TAutomationSagaCompensatingActionCoordinatorInput = z.infer<typeof AutomationSagaCompensatingActionCoordinatorInputSchema>;
export type TAutomationSagaCompensatingActionCoordinatorOutput = z.infer<typeof AutomationSagaCompensatingActionCoordinatorOutputSchema>;
```

## 3. Procedimento de Execução & Algoritmo
1. Interrompe a progressão do fluxo imediatamente após a falha de uma das etapas da saga.
2. Inverte a lista de etapas concluídas até o momento aplicando ordenação estrita LIFO.
3. Executa a ação compensatória de cada etapa fornecendo os parâmetros contextuais gravados.
4. Se todas as compensações forem concluídas com sucesso, finaliza a saga com status COMPENSATED.

## 4. Guardrails & Invariantes de Segurança
As ações compensatórias devem ser desenhadas para serem idempotentes e tolerantes a retentativas.
