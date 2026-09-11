---
name: recursive-subgoal-decomposer
description: Topological DAG decomposition for ultra-deep multi-step reasoning, dynamic dependency graph generation with cycle prevention and resource budgeting.
category: "Data, ML & Research"
---

# Q1 Frontier Skill: Recursive Sub-Goal Decomposer

## 1. Visão Geral
A skill **Recursive Sub-Goal Decomposer** resolve o problema de sobrecarga cognitiva e colapso de planejamento em tarefas de centenas de passos. Enquanto arquiteturas convencionais planejam linearmente em texto livre, este decompositor sintetiza dinamicamente um Grafo Acíclico Dirigido (DAG) com dependências explícitas, invariantes de ciclo e orçamentos de computação por nó.

## 2. Invariantes de Decomposição
1. **Detecção Formal de Ciclos (Tarjan / Kahn Algorithm):**
   - Antes de qualquer despacho de agente, a topologia do grafo é validada para garantir aciclicidade estrita (`isAcyclic: true`).
2. **Nós Folha com Complexidade Atômica:**
   - Nenhum nó terminal pode exigir mais de 3 chamadas de ferramenta. Se ultrapassar, é recursivamente particionado.
3. **Isolamento de Estado & Replay Determinístico:**
   - Cada sub-meta recebe apenas o sub-conjunto de contexto relevante para sua execução, prevenindo poluição de contexto.
4. **Teto de Retentativas e Circuit Breaker:**
   - Máximo de 3 sub-tentativas por nó (`maxAttempts <= 3`). Em caso de falha persistente, escalonamento topológico imediato.

## 3. Contratos de I/O (TypeScript / Zod)
```typescript
import { z } from "zod";

export const SubGoalNodeSchema = z.object({
  id: z.string().uuid(),
  title: z.string().min(5),
  dependencies: z.array(z.string().uuid()),
  assignedPersona: z.enum(["architect", "developer", "auditor", "debugger", "deployer", "security"]),
  maxToolBudget: z.number().int().min(1).max(5),
  status: z.enum(["pending", "in_progress", "completed", "blocked"]),
});

export const DecomposedPlanDAGSchema = z.object({
  planId: z.string().uuid(),
  originalGoal: z.string(),
  isAcyclic: z.literal(true),
  nodes: z.array(SubGoalNodeSchema),
  topologicalOrder: z.array(z.string().uuid()),
});
```

## 4. Triggers de Ativação & Roteamento Específico
- **Gatilho de Ativação:** Solicitações que envolvam migrações completas de banco, criação de novas stacks de ponta a ponta ou diagnósticos multi-repositório.
- **Roteamento:** Invocado pelo `SemanticRouter` quando o intent for classificado como `multi_step_complex_task`.

## Validação da skill
1. Decomposição topológica em DAG gera árvore de subtarefas sem dependências cíclicas.
2. Verificação de aciclicidade rejeita dependências circulares com erro fail-closed.
3. Orçamento de recursos impõe teto de profundidade de decomposição menor ou igual a 5.
