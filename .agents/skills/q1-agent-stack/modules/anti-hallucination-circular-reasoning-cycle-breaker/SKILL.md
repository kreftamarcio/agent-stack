---
name: anti-hallucination-circular-reasoning-cycle-breaker
description: "Detecção e quebra de cadeias de raciocínio circulares onde a conclusão é usada como premissa de sua própria validação."
domain: anti-hallucination
status: unverified
source_repo: kreftamarcio/q1-agent-stack@f4f8be29b129502aecb8624940530915f04c380f:.agents/skills/q1-agent-stack/modules/anti-hallucination-circular-reasoning-cycle-breaker/SKILL.md
license: MIT
---

# Anti Hallucination Circular Reasoning Cycle Breaker

Mapeia as dependências lógicas de uma cadeia de pensamento como um grafo direcionado e detecta ciclos dirigidos.

## 1. Gatilhos de Ativação & Recusa
- **Quando Usar:** Avaliação de respostas de Chain-of-Thought (CoT) longas e raciocínio multi-hop.
- **Quando Recusar:** Respostas diretas de uma única etapa sem inferência encadeada.

## 2. Contrato de Entrada e Saída (TypeScript / Zod)
```typescript
import { z } from "zod";

export const AntiHallucinationCircularReasoningCycleBreakerInputSchema = z.object({
  reasoningSteps: z.array(z.object({
    stepIndex: z.number().int(),
    premises: z.array(z.string()),
    conclusion: z.string()
  })).min(2)
}).strict();

export const AntiHallucinationCircularReasoningCycleBreakerOutputSchema = z.object({
  hasCircularReasoning: z.boolean(),
  cyclePath: z.array(z.string()),
  isAcyclic: z.boolean()
}).strict();

export type TAntiHallucinationCircularReasoningCycleBreakerInput = z.infer<typeof AntiHallucinationCircularReasoningCycleBreakerInputSchema>;
export type TAntiHallucinationCircularReasoningCycleBreakerOutput = z.infer<typeof AntiHallucinationCircularReasoningCycleBreakerOutputSchema>;
```

## 3. Procedimento de Execução & Algoritmo
1. Constrói grafo de precedência lógica entre proposições.
2. Executa algoritmo de Tarjan ou detecção de ciclos baseada em DFS.
3. Se detectar ciclo, extrai o caminho tautológico e invalida a cadeia.
4. Exige premissas base fundamentadas em axiomas ou fontes externas.

## 4. Guardrails & Invariantes de Segurança
Grafos de raciocínio com ciclos são rejeitados sumariamente como falácia de petição de princípio.
