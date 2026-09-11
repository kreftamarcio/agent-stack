---
name: clickup-missing-info-notifier
description: Auditoria de Definition of Ready (DoR) e notificação automatizada de campos e contextos ausentes em tarefas no ClickUp Brain.
category: "Documents & Office"
---

# 🛡️ Q1 Skill: ClickUp Missing Info Notifier

> **Origem:** ClickUp University — ClickUp Super Agents (Agents for Triaging)  
> **Objetivo:** Auditar se a tarefa possui todos os dados necessários antes de entrar na fila de desenvolvimento.

## Quando Usar (Triggers de Ativação)
- Ative sempre que uma tarefa for movida para o status "To Do", "Ready for Dev" ou "Sprint Backlog".
- Ative quando um ticket de suporte técnico for aberto sem anexos, logs ou passos de reprodução.
- Ative em triagens automáticas de requisitos de produto.

## Quando NÃO Usar
- Não use em tarefas de rascunho pessoal ou notas individuais.
- Não use em reuniões rápidas ou checklists informais.

## Procedimento de Execução (Idempotente)
1. **Auditoria de Critérios Mínimos:**
   - Para Bugs: Passos para reproduzir, comportamento esperado, comportamento atual, ambiente/logs.
   - Para Features: Critérios de aceitação, persona de usuário, contexto de negócio.
2. **Avaliação de Faltas:** Se faltar qualquer informação crítica:
   - Bloquear a transição para "In Progress".
   - Aplicar tag `needs-info`.
   - Adicionar comentário marcando o criador da tarefa com checklist específico do que precisa ser preenchido.
3. Se todos os critérios forem atendidos, remover tag `needs-info` e passar para atribuição.

## Contratos Zod & Circuit Breakers
```typescript
import { z } from "zod";

export const MissingInfoSchema = z.object({
  taskId: z.string(),
  taskType: z.enum(["BUG", "FEATURE", "TASK"]),
  checklistStatus: z.object({
    hasReproSteps: z.boolean(),
    hasExpectedBehavior: z.boolean(),
    hasEnvironmentOrLogs: z.boolean(),
    hasAcceptanceCriteria: z.boolean(),
  }),
  isReady: z.boolean(),
  missingFields: z.array(z.string()),
  commentDraft: z.string().optional(),
});
```
- **Circuit Breaker:** Limite de 2 notificações automáticas para não causar spam; após 2 tentativas sem resposta, escalar para o Team Lead.
