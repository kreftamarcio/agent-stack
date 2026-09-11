---
name: clickup-assignment-recommender
description: Recomendação determinística de atribuição de tarefas no ClickUp baseada em carga horária (workload) e especialidade técnica.
category: "Documents & Office"
---

# 👥 Q1 Skill: ClickUp Assignment Recommender

> **Origem:** ClickUp University — ClickUp Super Agents (Agents for Triaging)  
> **Objetivo:** Analisar a carga horária e a especialidade técnica do time para atribuir a tarefa ao membro mais apto.

## Quando Usar (Triggers de Ativação)
- Ative sempre que uma nova tarefa estiver no estado triado sem responsável atribuído.
- Ative durante o planejamento de sprint para balancear a alocação de pontos de história.
- Ative ao redistribuir tarefas de membros sobrecarregados (>85% de ocupação).

## Quando NÃO Usar
- Não use quando o responsável já foi explicitamente definido pelo Tech Lead.
- Não use em tarefas confidenciais com restrição nominativa de acesso.

## Procedimento de Execução (Idempotente)
1. **Extração de Requisitos Técnicos:** Identificar a stack (ex.: TypeScript, Next.js, n8n, SQL).
2. **Consulta de Capacidade:** Ler o painel de Workload da semana corrente do time no ClickUp.
3. **Mapeamento de Histórico:** Verificar quais membros resolveram tarefas com tags similares nos últimos 60 dias.
4. **Decisão:** Recomendar o membro que combina competência técnica e carga horária disponível (< 80% de ocupação).

## Contratos Zod & Circuit Breakers
```typescript
import { z } from "zod";

export const AssigneeRecommendationSchema = z.object({
  taskId: z.string(),
  recommendedAssigneeId: z.string(),
  recommendedAssigneeName: z.string(),
  confidence: z.number().min(0).max(1),
  metrics: z.object({
    currentWorkloadHours: z.number(),
    capacityLimitHours: z.number(),
    domainAffinityScore: z.number(),
  }),
  assignmentMode: z.enum(["AUTO_ASSIGN", "SUGGEST_IN_COMMENT"]),
});
```
- **Circuit Breaker:** Não auto-atribuir se houver empate técnico (< 5% de diferença de score); nesse caso, registrar comentário com os 2 candidatos recomendados.
