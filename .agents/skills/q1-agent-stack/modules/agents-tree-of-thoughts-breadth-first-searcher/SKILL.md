---
name: agents-tree-of-thoughts-breadth-first-searcher
description: "Busca em largura em árvores de pensamentos com avaliação de heurísticas de viabilidade a cada ramo."
domain: agents
status: unverified
source_repo: kreftamarcio/q1-agent-stack@6194e521c5cbc26dfbc4534fd4b9df35bb8e1cd3:.agents/skills/q1-agent-stack/modules/agents-tree-of-thoughts-breadth-first-searcher/SKILL.md
license: MIT
---

# Agents Tree Of Thoughts Breadth First Searcher

Expande e explora múltiplos caminhos de raciocínio simultaneamente (Tree of Thoughts), avaliando o potencial de cada ramificação antes de aprofundar a busca e podando ramos inviáveis para otimizar a resolução de problemas complexos.

## 1. Gatilhos de Ativação & Recusa
- **Quando Usar:** Planejamento estratégico de negócios, resolução de enigmas lógicos e sintetização de rotas de otimização.
- **Quando Recusar:** Tarefas conversacionais comuns em que o modelo direto de pensamento linear seja satisfatório.

## 2. Contrato de Entrada e Saída (TypeScript / Zod)
```typescript
import { z } from "zod";

export const AgentsTreeOfThoughtsBreadthFirstSearcherInputSchema = z.object({
  initialStateDescription: z.string(),
  maxBeamWidth: z.number().int().positive().default(3),
  searchDepthLimit: z.number().int().positive().default(4)
}).strict();

export const AgentsTreeOfThoughtsBreadthFirstSearcherOutputSchema = z.object({
  bestSolutionPath: z.array(z.string()),
  evaluatedBranchesCount: z.number().int().positive(),
  heuristicEvaluationScore: z.number()
}).strict();

export type TAgentsTreeOfThoughtsBreadthFirstSearcherInput = z.infer<typeof AgentsTreeOfThoughtsBreadthFirstSearcherInputSchema>;
export type TAgentsTreeOfThoughtsBreadthFirstSearcherOutput = z.infer<typeof AgentsTreeOfThoughtsBreadthFirstSearcherOutputSchema>;
```

## 3. Procedimento de Execução & Algoritmo
1. Gera múltiplos pensamentos candidatos para o primeiro passo de ação a partir do estado inicial.
2. Avalia heuristicamente o potencial de sucesso e a coerência de cada ramo gerado.
3. Seleciona os melhores caminhos (limitados pela largura de feixe beam width) descartando os ramos inferiores.
4. Repete o processo para os níveis subsequentes até alcançar o estado final ou esgotar a profundidade limite.

## 4. Guardrails & Invariantes de Segurança
Podar imediatamente ramos que demonstrem inconsistência lógica ou contradições flagrantes com fatos estabelecidos.
