---
name: agents-recursive-critique-refinement-engine
description: "Motor de crítica e refinamento recursivo onde um agente revisor audita a saída antes da entrega final."
domain: agents
status: unverified
source_repo: kreftamarcio/q1-agent-stack@6194e521c5cbc26dfbc4534fd4b9df35bb8e1cd3:.agents/skills/q1-agent-stack/modules/agents-recursive-critique-refinement-engine/SKILL.md
license: MIT
---

# Agents Recursive Critique Refinement Engine

Implementa o padrão gerador-crítico em que um agente elabora o produto de trabalho inicial e um segundo agente auditor independente avalia a entrega contra uma lista de critérios objetivos, devolvendo notas e correções pontuais.

## 1. Gatilhos de Ativação & Recusa
- **Quando Usar:** Redação de relatórios executivos, geração de código de alta segurança e elaboração de planos de auditoria.
- **Quando Recusar:** Aplicações de baixa latência em que o tempo de resposta seja mais crítico do que a perfeição formal da saída.

## 2. Contrato de Entrada e Saída (TypeScript / Zod)
```typescript
import { z } from "zod";

export const AgentsRecursiveCritiqueRefinementEngineInputSchema = z.object({
  draftWorkProduct: z.string(),
  acceptanceCriteriaList: z.array(z.string()),
  maxRefinementRounds: z.number().int().positive().default(2)
}).strict();

export const AgentsRecursiveCritiqueRefinementEngineOutputSchema = z.object({
  finalWorkProduct: z.string(),
  roundsCompletedCount: z.number().int().positive(),
  allCriteriaSatisfied: z.boolean()
}).strict();

export type TAgentsRecursiveCritiqueRefinementEngineInput = z.infer<typeof AgentsRecursiveCritiqueRefinementEngineInputSchema>;
export type TAgentsRecursiveCritiqueRefinementEngineOutput = z.infer<typeof AgentsRecursiveCritiqueRefinementEngineOutputSchema>;
```

## 3. Procedimento de Execução & Algoritmo
1. O agente gerador produz a primeira versão completa do artefato solicitado pelo usuário.
2. O agente auditor avalia a versão contra todos os critérios de aceitação emitindo parecer detalhado.
3. Se todos os critérios forem aprovados, a saída é imediatamente liberada para entrega final.
4. Se houver deficiências, o gerador reprocessa o artefato abordando especificamente as correções apontadas.

## 4. Guardrails & Invariantes de Segurança
Limitar o ciclo a no máximo 2 rodadas de refinamento para assegurar convergência e evitar custos recursivos.
