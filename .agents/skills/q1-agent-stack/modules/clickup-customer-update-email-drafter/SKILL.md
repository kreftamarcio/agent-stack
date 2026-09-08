---
name: clickup-customer-update-email-drafter
description: Consolidação quinzenal de entregas técnicas e redação assistida de comunicados executivos de progresso para clientes.
category: "Product, Growth & Communication"
---

# ✉️ Q1 Skill: ClickUp Customer Update Email Drafter

> **Origem:** ClickUp University — ClickUp Super Agents (Agents for Emailing)  
> **Objetivo:** Consolidar entregas técnicas da sprint e redigir um e-mail de atualização claro e sem jargões para clientes.

## Quando Usar (Triggers de Ativação)
- Ative na conclusão de cada sprint ou milestone voltado a clientes externos.
- Ative quando solicitado envio de relatório periódico de status de projeto.
- Ative para gerar rascunho executivo de progresso para stakeholders.

## Quando NÃO Usar
- Não use para comunicação de incidentes de segurança críticos (que exigem protocolo jurídico manual).
- Não use sem que haja tarefas marcadas como concluídas ou entregues no período.

## Procedimento de Execução (Idempotente)
1. **Coleta de Fatos Verificados:** Buscar tarefas movidas para "Closed" ou "Deployed" associadas ao cliente na última quinzena.
2. **Filtro Anti-Jargão:** Converter termos técnicos internos (ex.: "refactor do middleware JWT") em valor de negócio (ex.: "otimização da segurança e estabilidade no login de usuários").
3. **Geração da Mensagem:** Estruturar o e-mail em 3 seções:
   - *O que entregamos nos últimos 15 dias*
   - *No que estamos trabalhando agora*
   - *Próximas decisões / Validações necessárias do cliente*
4. **Draft Seguro:** Salvar como rascunho de e-mail na tarefa principal do cliente (nunca enviar sem confirmação humana).

## Contratos Zod & Circuit Breakers
```typescript
import { z } from "zod";

export const CustomerEmailDraftInputSchema = z.object({
  clientName: z.string(),
  timeframeDays: z.number().default(15),
  completedTaskIds: z.array(z.string()),
});

export const CustomerEmailDraftOutputSchema = z.object({
  subjectLine: z.string(),
  executiveSummary: z.string(),
  deliveries: z.array(z.string()),
  inProgress: z.array(z.string()),
  clientActionItems: z.array(z.string()),
  draftSavedInTaskId: z.string(),
});
```
- **Circuit Breaker:** Bloqueio fail-closed de envio automático: a skill gera EXCLUSIVAMENTE rascunho e nunca dispara e-mails diretamente via SMTP/API sem clique humano.
