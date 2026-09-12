---
name: agents-dag-task-graph-topological-executor
description: "Execução topológica de grafos acíclicos dirigidos de subtarefas com detecção de ciclos e resolução paralela."
domain: agents
status: unverified
source_repo: kreftamarcio/q1-agent-stack@6194e521c5cbc26dfbc4534fd4b9df35bb8e1cd3:.agents/skills/q1-agent-stack/modules/agents-dag-task-graph-topological-executor/SKILL.md
license: MIT
---

# Agents Dag Task Graph Topological Executor

Coordena a execução de planos complexos decompostos em grafos de dependência, identificando nós independentes para processamento concorrente e bloqueando tarefas até que seus pré-requisitos sejam validados com sucesso.

## 1. Gatilhos de Ativação & Recusa
- **Quando Usar:** Orquestração de pipelines de agentes com múltiplas etapas interdependentes e oportunidades de paralelismo.
- **Quando Recusar:** Fluxos lineares simples sem ramificações ou etapas condicionais.

## 2. Contrato de Entrada e Saída (TypeScript / Zod)
```typescript
import { z } from "zod";

export const AgentsDagTaskGraphTopologicalExecutorInputSchema = z.object({
  nodes: z.array(z.object({ id: z.string(), dependencies: z.array(z.string()) })),
  maxConcurrency: z.number().int().positive().default(4)
}).strict();

export const AgentsDagTaskGraphTopologicalExecutorOutputSchema = z.object({
  executionOrder: z.array(z.array(z.string())),
  hasCycles: z.boolean(),
  totalParallelWaves: z.number().int().positive()
}).strict();

export type TAgentsDagTaskGraphTopologicalExecutorInput = z.infer<typeof AgentsDagTaskGraphTopologicalExecutorInputSchema>;
export type TAgentsDagTaskGraphTopologicalExecutorOutput = z.infer<typeof AgentsDagTaskGraphTopologicalExecutorOutputSchema>;
```

## 3. Procedimento de Execução & Algoritmo
1. Constrói o grafo de adjacências e calcula o grau de entrada (in-degree) de cada nó da estrutura.
2. Identifica todos os nós com grau de entrada zero alocando-os na primeira onda de execução paralela.
3. Remove os nós executados atualizando os contadores de dependência dos nós subsequentes sucessivamente.
4. Verifica se todos os nós foram consumidos acusando erro de ciclo infinito caso restem nós não resolvidos.

## 4. Guardrails & Invariantes de Segurança
Rejeitar sumariamente grafos com ciclos antes de iniciar a execução de qualquer tarefa componente.
