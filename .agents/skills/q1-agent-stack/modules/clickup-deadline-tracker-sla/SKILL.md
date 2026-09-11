---
name: clickup-deadline-tracker-sla
description: Varredura ativa e preditiva de prazos de entrega e escalonamento determinístico de violações de SLA no ClickUp.
category: "Documents & Office"
---

# ⏱️ Q1 Skill: ClickUp Deadline Tracker & SLA Escalator

> **Origem:** ClickUp University — ClickUp Super Agents (Agents for Scheduling)  
> **Objetivo:** Prever atrasos antes que ocorram e notificar os responsáveis preventivamente.

## Quando Usar (Triggers de Ativação)
- Ative em execuções agendadas (cron diário matinal às 08:00).
- Ative ao identificar tarefas críticas com prazo de entrega nas próximas 48 horas.
- Ative em quadros operacionais de suporte ou incidentes com SLA contratual.

## Quando NÃO Usar
- Não use em tarefas com status "Closed" ou "Done".
- Não use em itens do backlog sem prazo definido.

## Procedimento de Execução (Idempotente)
1. **Varredura Ativa:** Buscar tarefas com prazo nas próximas 48 horas cujo status ainda seja "Not Started" ou "In Progress" com progresso inferior a 50%.
2. **Verificação de Impedimentos:** Checar se a tarefa tem dependências não resolvidas (`waiting_on`).
3. **Cálculo do Índice de Risco de SLA:**
   - Baixo: Em andamento, sem dependências bloqueantes.
   - Médio: Prazo em 24h com tarefas precedentes abertas.
   - Crítico: Prazo no mesmo dia e sem atividade recente no log.
4. **Ação:** Atualizar o campo customizado `Risco de Prazo` para `CRÍTICO` e notificar o responsável via ClickUp Chat.

## Contratos Zod & Circuit Breakers
```typescript
import { z } from "zod";

export const SlaTrackerInputSchema = z.object({
  workspaceId: z.string(),
  horizonHours: z.number().default(48),
});

export const SlaTaskAlertSchema = z.object({
  taskId: z.string(),
  assigneeId: z.string().optional(),
  dueDate: z.string().datetime(),
  riskLevel: z.enum(["LOW", "MEDIUM", "CRITICAL"]),
  escalatedToLead: z.boolean(),
  actionTaken: z.string(),
});
```
- **Circuit Breaker:** Não reenviar alertas para a mesma tarefa dentro de uma janela de 6 horas para evitar saturação de mensagens.
