---
name: agents-counterfactual-reasoning-evaluator
description: "Avaliação de caminhos alternativos de ação antes da tomada de decisões irreversíveis no ambiente."
domain: agents
status: unverified
source_repo: kreftamarcio/q1-agent-stack@6194e521c5cbc26dfbc4534fd4b9df35bb8e1cd3:.agents/skills/q1-agent-stack/modules/agents-counterfactual-reasoning-evaluator/SKILL.md
license: MIT
---

# Agents Counterfactual Reasoning Evaluator

Simula cenários hipotéticos ('o que aconteceria se a alternativa B fosse escolhida em vez da alternativa A?'), antecipando impactos secundários e custos de reversão antes de autorizar a ação no sistema real.

## 1. Gatilhos de Ativação & Recusa
- **Quando Usar:** Decisões de refatoração estrutural, seleção de dependências críticas e alterações de esquema de dados.
- **Quando Recusar:** Operações triviais e de rotina sem potencial de causar impactos adversos no sistema.

## 2. Contrato de Entrada e Saída (TypeScript / Zod)
```typescript
import { z } from "zod";

export const AgentsCounterfactualReasoningEvaluatorInputSchema = z.object({
  primaryProposedAction: z.string(),
  alternativeActions: z.array(z.string()),
  riskEvaluationCriteria: z.array(z.string())
}).strict();

export const AgentsCounterfactualReasoningEvaluatorOutputSchema = z.object({
  preferredAction: z.string(),
  comparativeAnalysisSummary: z.string(),
  riskDifferentialScore: z.number()
}).strict();

export type TAgentsCounterfactualReasoningEvaluatorInput = z.infer<typeof AgentsCounterfactualReasoningEvaluatorInputSchema>;
export type TAgentsCounterfactualReasoningEvaluatorOutput = z.infer<typeof AgentsCounterfactualReasoningEvaluatorOutputSchema>;
```

## 3. Procedimento de Execução & Algoritmo
1. Modela as consequências diretas e os efeitos colaterais de cada alternativa de ação identificada.
2. Avalia a probabilidade de falha e a facilidade de reversão para cada cenário hipotético.
3. Confronta as estimativas com os critérios de tolerância a risco estabelecidos para o projeto.
4. Confirma a escolha da ação principal ou recomenda a rota alternativa de menor risco residual.

## 4. Guardrails & Invariantes de Segurança
Privilegiar sempre a alternativa que ofereça caminho claro de reversão segura em caso de imprevistos.
