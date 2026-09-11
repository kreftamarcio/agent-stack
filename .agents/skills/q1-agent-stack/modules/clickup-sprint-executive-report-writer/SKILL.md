---
name: clickup-sprint-executive-report-writer
description: Geração automatizada de relatórios executivos de encerramento de sprint, métricas de vazão (cycle time) e DORA no ClickUp.
category: "Documents & Office"
---

# 📊 Q1 Skill: ClickUp Sprint Executive Report Writer

> **Origem:** ClickUp University — ClickUp Super Agents (Agents for Project Management)  
> **Objetivo:** Gerar relatório executivo instantâneo de desempenho e entrega de sprint para lideranças.

## Quando Usar (Triggers de Ativação)
- Ative sempre que uma Sprint for movida para o status "Closed" ou "Archived".
- Ative em reuniões de retrospectiva de engenharia para apresentação de métricas.
- Ative quando a diretoria solicitar sumário de produtividade e entrega por squad.

## Quando NÃO Usar
- Não use em sprints que ainda estejam ativas no meio do ciclo.
- Não use em listas não estruturadas que não sigam o modelo de Sprint.

## Procedimento de Execução (Idempotente)
1. **Agregação de Métricas:**
   - Pontos/Horas planejados vs. Pontos/Horas entregues (Taxa de Conclusão).
   - Tarefas com escopo adicionado no meio da sprint (Scope Creep).
   - Bloqueios recorrentes e tempo médio de resolução (Cycle Time).
2. **Síntese Executiva:** Gerar Doc oficial da Sprint com sumário executivo de 1 página e gráfico de distribuição de esforço.
3. **Distribuição:** Publicar resumo no ClickUp Chat da liderança com link direto para o relatório analítico detalhado.

## Contratos Zod & Circuit Breakers
```typescript
import { z } from "zod";

export const SprintReportInputSchema = z.object({
  sprintId: z.string(),
  sprintName: z.string(),
  startDate: z.string().datetime(),
  endDate: z.string().datetime(),
});

export const SprintReportOutputSchema = z.object({
  completionRatePercent: z.number().min(0).max(100),
  plannedPoints: z.number(),
  deliveredPoints: z.number(),
  scopeCreepCount: z.number(),
  averageCycleTimeHours: z.number(),
  executiveSummaryText: z.string(),
  createdDocUrl: z.string().url(),
});
```
- **Circuit Breaker:** Relatório marcado como preliminar se mais de 10% das tarefas da sprint estiverem com status indeterminado ou sem pontos estimados.
