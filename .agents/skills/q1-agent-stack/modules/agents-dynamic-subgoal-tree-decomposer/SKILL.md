---
name: agents-dynamic-subgoal-tree-decomposer
description: "Decomposição recursiva de metas complexas em árvores de subtarefas auditáveis com estimativa de complexidade."
domain: agents
status: unverified
source_repo: kreftamarcio/q1-agent-stack@6194e521c5cbc26dfbc4534fd4b9df35bb8e1cd3:.agents/skills/q1-agent-stack/modules/agents-dynamic-subgoal-tree-decomposer/SKILL.md
license: MIT
---

# Agents Dynamic Subgoal Tree Decomposer

Divide objetivos amplos em unidades atômicas e testáveis de trabalho organizadas hierarquicamente, avaliando a granularidade de cada nó e determinando se uma meta requer maior detalhamento ou está pronta para execução direta.

## 1. Gatilhos de Ativação & Recusa
- **Quando Usar:** Fase de planejamento de projetos de software, refatorações amplas e investigações técnicas estruturadas.
- **Quando Recusar:** Tarefas simples e diretas que possam ser concluídas em um único passo sem planejamento formal.

## 2. Contrato de Entrada e Saída (TypeScript / Zod)
```typescript
import { z } from "zod";

export const AgentsDynamicSubgoalTreeDecomposerInputSchema = z.object({
  rootGoalDescription: z.string(),
  maxTreeDepth: z.number().int().positive().default(3),
  complexityBudget: z.number().positive().default(100)
}).strict();

export const AgentsDynamicSubgoalTreeDecomposerOutputSchema = z.object({
  subgoalsCount: z.number().int().positive(),
  decomposedTree: z.record(z.unknown()),
  totalEstimatedEffort: z.number().positive()
}).strict();

export type TAgentsDynamicSubgoalTreeDecomposerInput = z.infer<typeof AgentsDynamicSubgoalTreeDecomposerInputSchema>;
export type TAgentsDynamicSubgoalTreeDecomposerOutput = z.infer<typeof AgentsDynamicSubgoalTreeDecomposerOutputSchema>;
```

## 3. Procedimento de Execução & Algoritmo
1. Analisa a meta raiz extraindo os requisitos funcionais e critérios de aceitação fundamentais.
2. Identifica os blocos de trabalho principais dividindo o objetivo em subtarefas de nível primário.
3. Aplica recursão sobre subtarefas que ainda apresentem alta complexidade até atingir unidades atômicas.
4. Associa a cada folha da árvore um critério objetivo de verificação para comprovação de conclusão.

## 4. Guardrails & Invariantes de Segurança
Limitar a profundidade da árvore para evitar decomposição excessiva que gere subtarefas triviais e burocráticas.
