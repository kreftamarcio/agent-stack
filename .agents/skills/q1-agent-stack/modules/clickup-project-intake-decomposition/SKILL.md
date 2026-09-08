---
name: clickup-project-intake-decomposition
description: Decomposição hierárquica e topológica de briefings e projetos em épicos, tarefas atômicas e critérios de aceitação no ClickUp.
category: "Documents & Office"
---

# 🏗️ Q1 Skill: ClickUp Project Intake & Decomposition

> **Origem:** ClickUp University — ClickUp Super Agents (Agents for Project Management)  
> **Objetivo:** Converter requisitos em bruto recebidos em formulários ou docs em uma árvore hierárquica completa de tarefas e subtarefas.

## Quando Usar (Triggers de Ativação)
- Ative sempre que um novo briefing for submetido via ClickUp Form, Doc ou e-mail de cliente.
- Ative no início de novos projetos para decomposição de épicos em tarefas atômicas executáveis (2h a 8h).
- Ative quando um escopo precisar ser fatiado com dependências de grafo estritas.

## Quando NÃO Usar
- Não use para micro-alterações ou correções pontuais de bugs de 1 linha.
- Não use sem objetivos de entrega claramente demarcados.

## Procedimento de Execução (Idempotente)
1. **Validação do Escopo:** Verificar objetivos, restrições e entregáveis principais.
2. **Decomposição Topológica:**
   - Criar Épico ou Lista dedicada.
   - Gerar tarefas atômicas (duração estimada entre 2h e 8h cada).
   - Definir critérios de aceitação específicos para cada subtarefa.
3. **Mapeamento de Dependências:** Configurar relações `blocking` e `waiting_on` para garantir ordem estrita de execução.

## Contratos Zod & Circuit Breakers
```typescript
import { z } from "zod";

export const ProjectDecompositionSchema = z.object({
  projectName: z.string(),
  epicId: z.string(),
  tasks: z.array(
    z.object({
      title: z.string(),
      description: z.string(),
      estimatedHours: z.number().max(16),
      dependencies: z.array(z.string()).default([]),
      acceptanceCriteria: z.array(z.string()).min(1),
    })
  ).min(1).max(30),
});
```
- **Circuit Breaker:** Proibição de gerar árvores com mais de 3 níveis de profundidade (evita explosão combinatorial no grafo).
