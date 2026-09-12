---
name: context-token-budget-circuit-breaker
description: "Circuit breaker que interrompe expansão de prompt ou aciona sumarização compulsória ao atingir 85% da janela máxima."
domain: context
status: unverified
source_repo: kreftamarcio/q1-agent-stack@ce3c5c2a386bafedd05ab1500a5a18ed8aed3a18:.agents/skills/q1-agent-stack/modules/context-token-budget-circuit-breaker/SKILL.md
license: MIT
---

# Context Token Budget Circuit Breaker

Mede preventivamente o tamanho total do contexto antes de disparar chamadas ao LLM, abrindo o circuito se a janela projetada for estourada.

## 1. Gatilhos de Ativação & Recusa
- **Quando Usar:** Fronteiras de chamada de API para LLMs onde estourar o limite gera erro fatal de HTTP 400 ContextWindowExceeded.
- **Quando Recusar:** Pipelines de inferência locais com memória infinita simulada sem cobrança por token ou limite de janela.

## 2. Contrato de Entrada e Saída (TypeScript / Zod)
```typescript
import { z } from "zod";

export const ContextTokenBudgetCircuitBreakerInputSchema = z.object({
  currentPromptTokenCount: z.number().int().positive(),
  maxModelWindowTokens: z.number().int().positive(),
  safetyThresholdPercent: z.number().min(50).max(95).default(85)
}).strict();

export const ContextTokenBudgetCircuitBreakerOutputSchema = z.object({
  circuitState: z.enum(["CLOSED", "HALF_OPEN", "TRIPPED"]),
  canProceed: z.boolean(),
  recommendedAction: z.enum(["EXECUTE", "SUMMARIZE_COMPULSORY", "PRUNE_NON_ESSENTIAL", "ABORT"]),
  availableTokenMargin: z.number().int()
}).strict();

export type TContextTokenBudgetCircuitBreakerInput = z.infer<typeof ContextTokenBudgetCircuitBreakerInputSchema>;
export type TContextTokenBudgetCircuitBreakerOutput = z.infer<typeof ContextTokenBudgetCircuitBreakerOutputSchema>;
```

## 3. Procedimento de Execução & Algoritmo
1. Calcula a taxa de ocupação da janela: occupancy = (currentPromptTokens / maxModelTokens) * 100.
2. Se occupancy < safetyThresholdPercent, mantém o circuito fechado (CLOSED) e autoriza a chamada.
3. Se occupancy >= safetyThresholdPercent, dispara o disjuntor (TRIPPED) e bloqueia a chamada imediata.
4. Aciona rotina compulsória de sumarização ou descarte de blocos não essenciais para desarmar o alarme.

## 4. Guardrails & Invariantes de Segurança
Nunca permitir a invocação do modelo quando o circuito estiver em estado TRIPPED.
