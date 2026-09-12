---
name: automation-queue-priority-starvation-preventer
description: "Agendador de filas multi-prioridade com prevenção de inanição (starvation) via escalonamento ponderado round-robin."
domain: automation
status: unverified
source_repo: kreftamarcio/q1-agent-stack@aa7ea733ed4875fce085320d7b533bd724c10377:.agents/skills/q1-agent-stack/modules/automation-queue-priority-starvation-preventer/SKILL.md
license: MIT
---

# Automation Queue Priority Starvation Preventer

Distribui o consumo entre filas de prioridade alta, média e baixa garantindo que tarefas de prioridade inferior recebam uma fatia mínima garantida de processamento, evitando inanição prolongada.

## 1. Gatilhos de Ativação & Recusa
- **Quando Usar:** Sistemas de filas compartilhadas onde tarefas urgentes concorrem com tarefas de manutenção em lote.
- **Quando Recusar:** Filas homogêneas onde todas as mensagens possuem a mesma relevância e prazo de entrega.

## 2. Contrato de Entrada e Saída (TypeScript / Zod)
```typescript
import { z } from "zod";

export const AutomationQueuePriorityStarvationPreventerInputSchema = z.object({
  highPriorityQueueDepth: z.number().int().nonnegative(),
  mediumPriorityQueueDepth: z.number().int().nonnegative(),
  lowPriorityQueueDepth: z.number().int().nonnegative(),
  weightRatioRatioHighMedLow: z.tuple([z.number().int().positive(), z.number().int().positive(), z.number().int().positive()]).default([5, 3, 1])
}).strict();

export const AutomationQueuePriorityStarvationPreventerOutputSchema = z.object({
  selectedQueueToPoll: z.enum(['HIGH', 'MEDIUM', 'LOW']),
  remainingRatioQuota: z.array(z.number().int().nonnegative()),
  isLowPriorityAgingEnforced: z.boolean()
}).strict();

export type TAutomationQueuePriorityStarvationPreventerInput = z.infer<typeof AutomationQueuePriorityStarvationPreventerInputSchema>;
export type TAutomationQueuePriorityStarvationPreventerOutput = z.infer<typeof AutomationQueuePriorityStarvationPreventerOutputSchema>;
```

## 3. Procedimento de Execução & Algoritmo
1. Inspeciona a profundidade de cada fila e os créditos de processamento alocados no ciclo atual.
2. Consome mensagens da fila prioritária até esgotar a cota definida na razão de pesos.
3. Alterna o consumo para as filas de média e baixa prioridade garantindo o atendimento mínimo obrigatório.
4. Aplica envelhecimento (aging) promovendo mensagens de baixa prioridade retidas há mais de 1 hora.

## 4. Guardrails & Invariantes de Segurança
Nunca permitir que a fila de baixa prioridade fique mais de 100 ciclos sem processar pelo menos um item.
