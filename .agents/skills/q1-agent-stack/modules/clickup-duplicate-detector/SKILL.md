---
name: clickup-duplicate-detector
description: Identificação semântica e resolução determinística de tarefas redundantes no ClickUp Brain antes de consumirem tempo da equipe.
category: "Documents & Office"
---

# 🤖 Q1 Skill: ClickUp Duplicate Detector

> **Origem:** ClickUp University — ClickUp Super Agents (Agents for Triaging)  
> **Objetivo:** Detectar duplicidades em tempo real em listas e backlogs, relacionando tarefas e evitando retrabalho.

## Quando Usar (Triggers de Ativação)
- Ative sempre que uma nova tarefa for criada ou alterada na Lista de Triagem ou Backlog.
- Ative ao importar listas de tarefas ou tickets em lote para desduplicação semântica.
- Ative quando um usuário relatar suspeita de tarefas repetidas no espaço de trabalho.

## Quando NÃO Usar
- Não use em tarefas marcadas explicitamente como recorrentes (Daily, Sprint Review).
- Não use quando a lista for de histórico arquivado.

## Procedimento de Execução (Idempotente)
1. **Extração de Vetor Semântico:** Extrair título, descrição e tags da nova tarefa.
2. **Busca na Lista:** Executar consulta no ClickUp Brain nas tarefas abertas nos últimos 30 dias na mesma pasta/espaço.
3. **Cálculo de Similaridade:** Comparar escopo, objetivo e componentes técnicos. Se a similaridade for superior a 80%:
   - Marcar a nova tarefa como duplicada.
   - Criar relação de link `relates_to` ou `waiting_on` com a tarefa canônica original.
   - Postar comentário formal citando a URL da tarefa original e solicitando confirmação humana.
4. Se similaridade < 80%, liberar tarefa para o nó seguinte (Missing Info Check).

## Contratos Zod & Circuit Breakers
```typescript
import { z } from "zod";

export const DuplicateCheckInputSchema = z.object({
  taskId: z.string(),
  taskTitle: z.string().min(3),
  taskDescription: z.string(),
  listId: z.string(),
});

export const DuplicateCheckOutputSchema = z.object({
  isDuplicate: z.boolean(),
  canonicalTaskId: z.string().optional(),
  similarityScore: z.number().min(0).max(1),
  reasoning: z.string(),
  actionTaken: z.enum(["LINKED_AND_COMMENTED", "PASSED_TO_NEXT_NODE"]),
});
```
- **Circuit Breaker:** Max 50 tarefas avaliadas por lote; se o modelo retornar escore ambíguo (0.75-0.82), não fechar a tarefa, apenas criar link sugestivo sem alterar status.
