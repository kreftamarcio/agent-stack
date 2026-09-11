---
name: clickup-critical-path-resolver
description: Detecção de dependências circulares e cálculo determinístico do caminho crítico em grafos de tarefas no ClickUp.
category: "Documents & Office"
---

# ⚡ Q1 Skill: ClickUp Critical Path Resolver

> **Origem:** ClickUp University — ClickUp Super Agents (Agents for Project Management)  
> **Objetivo:** Resolver conflitos de cronograma, detectar dependências circulares e otimizar o caminho crítico.

## Quando Usar (Triggers de Ativação)
- Ative sempre que datas de entrega ou marcos (milestones) forem alterados em um projeto.
- Ative quando novas dependências forem vinculadas a tarefas já existentes.
- Ative ao detectar potenciais atrasos em cascata na esteira de desenvolvimento.

## Quando NÃO Usar
- Não use em tarefas isoladas sem nenhuma relação de dependência declarada.
- Não use em fluxos exclusivamente kanban sem datas-limite.

## Procedimento de Execução (Idempotente)
1. **Construção do Grafo Acíclico Dirigido (DAG):** Mapear todas as tarefas e seus nós de dependência.
2. **Validação de Ciclos:** Executar algoritmo de ordenação topológica. Se for detectado ciclo infinito A -> B -> A, emitir alerta de erro impeditivo.
3. **Cálculo do Caminho Crítico:** Calcular o caminho mais longo de tarefas interdependentes que dita a data final do projeto.
4. **Notificação de Riscos:** Se o caminho crítico ultrapassar a data limite (Milestone Due Date), destacar os gargalos no chat do projeto.

## Contratos Zod & Circuit Breakers
```typescript
import { z } from "zod";

export const CriticalPathInputSchema = z.object({
  projectId: z.string(),
  milestoneDueDate: z.string().datetime(),
  taskIds: z.array(z.string()).min(2),
});

export const CriticalPathOutputSchema = z.object({
  hasCycles: z.boolean(),
  criticalPathTaskIds: z.array(z.string()),
  estimatedCompletionDate: z.string().datetime(),
  slaBreachRisk: z.enum(["LOW", "MEDIUM", "CRITICAL"]),
  cycleDescription: z.string().optional(),
});
```
- **Circuit Breaker:** Interromper imediatamente e alertar administradores se um ciclo circular for detectado, revertendo a última dependência adicionada.
