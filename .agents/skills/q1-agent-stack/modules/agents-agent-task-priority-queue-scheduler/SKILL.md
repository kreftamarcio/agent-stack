---
name: agents-agent-task-priority-queue-scheduler
description: "Fila de prioridades adaptativa para escalonamento de subtarefas baseada em dependências e prazos de SLA."
domain: agents
status: unverified
source_repo: kreftamarcio/q1-agent-stack@6194e521c5cbc26dfbc4534fd4b9df35bb8e1cd3:.agents/skills/q1-agent-stack/modules/agents-agent-task-priority-queue-scheduler/SKILL.md
license: MIT
---

# Agents Agent Task Priority Queue Scheduler

Ordena as tarefas pendentes dos agentes atribuindo pesos dinâmicos em função da urgência, criticidade do serviço e número de tarefas que dependem de sua conclusão (caminho crítico), maximizando a vazão do sistema.

## 1. Gatilhos de Ativação & Recusa
- **Quando Usar:** Orquestração de enxames de agentes com múltiplos trabalhos concorrentes competindo por recursos de inferência.
- **Quando Recusar:** Filas simples do tipo FIFO (primeiro a entrar, primeiro a sair) sem diferenciação de urgência.

## 2. Contrato de Entrada e Saída (TypeScript / Zod)
```typescript
import { z } from "zod";

export const AgentsAgentTaskPriorityQueueSchedulerInputSchema = z.object({
  pendingTasks: z.array(z.object({ taskId: z.string(), basePriority: z.number(), dependentTasksCount: z.number() }))
}).strict();

export const AgentsAgentTaskPriorityQueueSchedulerOutputSchema = z.object({
  scheduledTaskQueue: z.array(z.string()),
  topPriorityTaskId: z.string(),
  queueDepthCount: z.number().int().positive()
}).strict();

export type TAgentsAgentTaskPriorityQueueSchedulerInput = z.infer<typeof AgentsAgentTaskPriorityQueueSchedulerInputSchema>;
export type TAgentsAgentTaskPriorityQueueSchedulerOutput = z.infer<typeof AgentsAgentTaskPriorityQueueSchedulerOutputSchema>;
```

## 3. Procedimento de Execução & Algoritmo
1. Calcula o peso de prioridade efetiva de cada tarefa somando sua urgência ao fator de dependência acumulada.
2. Identifica as tarefas que se encontram no caminho crítico do projeto atribuindo precedência máxima.
3. Ordena a fila em ordem decrescente de pontuação de prioridade.
4. Despacha a primeira tarefa da fila para o pool de agentes executores disponíveis no ambiente.

## 4. Guardrails & Invariantes de Segurança
Implementar mecanismo de prevenção de inanição (aging) para garantir que tarefas de baixa prioridade sejam eventualmente processadas.
