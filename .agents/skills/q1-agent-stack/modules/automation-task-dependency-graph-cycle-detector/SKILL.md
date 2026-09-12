---
name: automation-task-dependency-graph-cycle-detector
description: "Detector formal de ciclos em grafos de dependência de tarefas de automação via busca em profundidade (DFS)."
domain: automation
status: unverified
source_repo: kreftamarcio/q1-agent-stack@aa7ea733ed4875fce085320d7b533bd724c10377:.agents/skills/q1-agent-stack/modules/automation-task-dependency-graph-cycle-detector/SKILL.md
license: MIT
---

# Automation Task Dependency Graph Cycle Detector

Varre as declarações de dependência entre nós de um fluxo antes da execução, identificando ciclos que causariam deadlocks ou execuções infinitas através de algoritmo de coloração de nós em três cores.

## 1. Gatilhos de Ativação & Recusa
- **Quando Usar:** Validação prévia à execução de grafos de tarefas construídos dinamicamente ou importados de terceiros.
- **Quando Recusar:** Pipelines com estrutura estritamente sequencial comprovada em tempo de compilação.

## 2. Contrato de Entrada e Saída (TypeScript / Zod)
```typescript
import { z } from "zod";

export const AutomationTaskDependencyGraphCycleDetectorInputSchema = z.object({
  taskDependencies: z.record(z.array(z.string())),
  strictDirectedAcyclicCheck: z.boolean().default(true)
}).strict();

export const AutomationTaskDependencyGraphCycleDetectorOutputSchema = z.object({
  isAcyclic: z.boolean(),
  detectedCyclePath: z.array(z.string()).optional(),
  topologicallySortedNodes: z.array(z.string()).optional(),
  totalNodesAudited: z.number().int().positive()
}).strict();

export type TAutomationTaskDependencyGraphCycleDetectorInput = z.infer<typeof AutomationTaskDependencyGraphCycleDetectorInputSchema>;
export type TAutomationTaskDependencyGraphCycleDetectorOutput = z.infer<typeof AutomationTaskDependencyGraphCycleDetectorOutputSchema>;
```

## 3. Procedimento de Execução & Algoritmo
1. Inicializa o estado de coloração de todos os vértices do grafo (BRANCO: não visitado).
2. Realiza busca em profundidade recursiva marcando o vértice atual como CINZA (em processamento).
3. Se encontrar um vizinho CINZA, constata ciclo e reconstrói o caminho completo da dependência circular.
4. Ao concluir sem ciclos, marca os nós como PRETO e produz a ordenação topológica determinística.

## 4. Guardrails & Invariantes de Segurança
Bloquear sumariamente a compilação ou disparo de qualquer grafo de tarefas que contenha ciclos.
