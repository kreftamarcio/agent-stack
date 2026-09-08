---
name: clickup-meeting-manager-action-items
description: Extração estruturada de itens de ação, donos e prazos a partir de notas de reuniões, Docs e ClickUp Clips.
category: "Documents & Office"
---

# 🎙️ Q1 Skill: ClickUp Meeting Manager & Action Items Extractor

> **Origem:** ClickUp University — ClickUp Super Agents (Agents for Scheduling)  
> **Objetivo:** Extrair tarefas acionáveis com responsáveis e prazos a partir de notas de reunião ou ClickUp Clips.

## Quando Usar (Triggers de Ativação)
- Ative sempre que um novo ClickUp Clip de reunião for finalizado e transcrito.
- Ative quando um documento receber a tag `#meeting-notes` ou for inserido na pasta de atas.
- Ative para gerar tarefas acionáveis a partir de reuniões 1:1, dailies ou alinhamentos de sprint.

## Quando NÃO Usar
- Não use em gravações de webinars de treinamento sem compromissos de equipe.
- Não use em mensagens informais de chat que não configuram reunião.

## Procedimento de Execução (Idempotente)
1. **Ingestão da Transcrição:** Ler a transcrição do Clip ou o conteúdo do documento de ata.
2. **Isolamento de Compromissos:** Filtrar declarações que contenham promessas de entrega explícitas ("Vou enviar X até amanhã", "Fulano precisa revisar Y").
3. **Criação Estruturada:**
   - Criar tarefas individuais diretamente na Lista do projeto relevante.
   - Atribuir o responsável correspondente mencionado no áudio/texto.
   - Configurar o Due Date baseado na menção temporal relativa ("próxima segunda", "fim do dia").
4. **Recap no Doc:** Anexar tabela com resumo das decisões e links das tarefas geradas no final da ata da reunião.

## Contratos Zod & Circuit Breakers
```typescript
import { z } from "zod";

export const ActionItemSchema = z.object({
  description: z.string().min(5),
  ownerName: z.string(),
  relativeDueDateText: z.string().optional(),
  resolvedDueDate: z.string().datetime().optional(),
  targetListId: z.string(),
});

export const MeetingExtractionResultSchema = z.object({
  sourceDocumentId: z.string(),
  actionItemsCreated: z.array(ActionItemSchema),
  decisionsSummary: z.array(z.string()),
});
```
- **Circuit Breaker:** Requer confirmação humana para criação de tarefas se o identificador do responsável for ambíguo (múltiplos membros com mesmo nome).
