---
name: agents-agentic-workflow-step-budget-enforcer
description: "Controle rígido do teto de passos por sessão prevenindo loops infinitos e explosão de custos de inferência."
domain: agents
status: unverified
source_repo: kreftamarcio/q1-agent-stack@6194e521c5cbc26dfbc4534fd4b9df35bb8e1cd3:.agents/skills/q1-agent-stack/modules/agents-agentic-workflow-step-budget-enforcer/SKILL.md
license: MIT
---

# Agents Agentic Workflow Step Budget Enforcer

Monitora o consumo de passos de execução, requisições de ferramentas e chamadas a modelos em cada ciclo operacional do agente, suspendendo a execução e emitindo relatório quando o orçamento for ultrapassado.

## 1. Gatilhos de Ativação & Recusa
- **Quando Usar:** Todas as sessões autônomas de agentes com capacidade de execução em segundo plano ou tarefas de longa duração.
- **Quando Recusar:** Scripts determinísticos com laços de repetição fixos e de término matematicamente comprovado.

## 2. Contrato de Entrada e Saída (TypeScript / Zod)
```typescript
import { z } from "zod";

export const AgentsAgenticWorkflowStepBudgetEnforcerInputSchema = z.object({
  currentStepCount: z.number().int().nonnegative(),
  maxAllowedSteps: z.number().int().positive().default(25),
  currentSessionTokensUsed: z.number().int().nonnegative()
}).strict();

export const AgentsAgenticWorkflowStepBudgetEnforcerOutputSchema = z.object({
  isBudgetDepleted: z.boolean(),
  remainingSteps: z.number().int().nonnegative(),
  shouldGracefullyHalt: z.boolean()
}).strict();

export type TAgentsAgenticWorkflowStepBudgetEnforcerInput = z.infer<typeof AgentsAgenticWorkflowStepBudgetEnforcerInputSchema>;
export type TAgentsAgenticWorkflowStepBudgetEnforcerOutput = z.infer<typeof AgentsAgenticWorkflowStepBudgetEnforcerOutputSchema>;
```

## 3. Procedimento de Execução & Algoritmo
1. Incrementa o contador de passos a cada ciclo de raciocínio ou invocação de ferramenta realizada.
2. Compara o total acumulado contra o teto máximo definido na política de execução da sessão.
3. Ao atingir 80% do teto, instrui o agente a consolidar os resultados e preparar a conclusão da tarefa.
4. Ao atingir o teto absoluto, bloqueia novas invocações e emite o sumário do trabalho executado até o momento.

## 4. Guardrails & Invariantes de Segurança
Sempre reservar pelo menos um passo final para que o agente sintetize o relatório das atividades parciais.
