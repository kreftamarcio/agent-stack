---
name: automation-workflow-execution-sla-budget-monitor
description: "Monitor de orçamento de SLA de execução de fluxos com alerta preventivo de degradação temporal."
domain: automation
status: unverified
source_repo: kreftamarcio/q1-agent-stack@aa7ea733ed4875fce085320d7b533bd724c10377:.agents/skills/q1-agent-stack/modules/automation-workflow-execution-sla-budget-monitor/SKILL.md
license: MIT
---

# Automation Workflow Execution Sla Budget Monitor

Calcula a queima de tempo de execução em relação ao Service Level Agreement (SLA) acordado para o fluxo, alertando sistemas de monitoramento antes que o prazo de entrega seja violado.

## 1. Gatilhos de Ativação & Recusa
- **Quando Usar:** Processos operacionais com prazos contratuais rígidos de entrega (compensações financeiras, relatórios).
- **Quando Recusar:** Automações em background sem compromisso formal de tempo de conclusão.

## 2. Contrato de Entrada e Saída (TypeScript / Zod)
```typescript
import { z } from "zod";

export const AutomationWorkflowExecutionSlaBudgetMonitorInputSchema = z.object({
  workflowStartedTimestamp: z.string(),
  maximumSlaSeconds: z.number().positive(),
  currentStepIndex: z.number().int().positive(),
  totalExpectedSteps: z.number().int().positive()
}).strict();

export const AutomationWorkflowExecutionSlaBudgetMonitorOutputSchema = z.object({
  elapsedSeconds: z.number().positive(),
  slaConsumedPercentage: z.number().min(0).max(100),
  isAtRiskOfBreach: z.boolean(),
  projectedCompletionSeconds: z.number().positive()
}).strict();

export type TAutomationWorkflowExecutionSlaBudgetMonitorInput = z.infer<typeof AutomationWorkflowExecutionSlaBudgetMonitorInputSchema>;
export type TAutomationWorkflowExecutionSlaBudgetMonitorOutput = z.infer<typeof AutomationWorkflowExecutionSlaBudgetMonitorOutputSchema>;
```

## 3. Procedimento de Execução & Algoritmo
1. Calcula o tempo decorrido desde a inicialização do fluxo até o momento atual.
2. Estima a velocidade média de conclusão de cada passo e projeta o tempo total de conclusão do workflow.
3. Se o percentual de SLA consumido atingir 80% antes da conclusão, emite alerta de risco iminente.
4. Se o tempo decorrido ultrapassar 100% do SLA, registra violação de contrato de serviço nos relatórios.

## 4. Guardrails & Invariantes de Segurança
Emitir alerta preventivo quando o SLA consumido ultrapassar 75% da meta definida.
