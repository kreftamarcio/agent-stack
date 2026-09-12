---
name: agents-reflexion-self-healing-retry-loop
description: "Loop de reflexão e autocorreção com memória episódica de falhas prévias e ajuste adaptativo de estratégia."
domain: agents
status: unverified
source_repo: kreftamarcio/q1-agent-stack@6194e521c5cbc26dfbc4534fd4b9df35bb8e1cd3:.agents/skills/q1-agent-stack/modules/agents-reflexion-self-healing-retry-loop/SKILL.md
license: MIT
---

# Agents Reflexion Self Healing Retry Loop

Implementa o padrão Reflexion permitindo que o agente analise a saída de erro gerada por tentativas anteriores, formule uma crítica estruturada sobre a causa da falha e gere um plano refinado para a próxima iteração.

## 1. Gatilhos de Ativação & Recusa
- **Quando Usar:** Tarefas complexas de geração de código, depuração automatizada e resolução de problemas lógicos.
- **Quando Recusar:** Erros determinísticos de autenticação ou limites de infraestrutura que não se resolvem por raciocínio.

## 2. Contrato de Entrada e Saída (TypeScript / Zod)
```typescript
import { z } from "zod";

export const AgentsReflexionSelfHealingRetryLoopInputSchema = z.object({
  attemptIndex: z.number().int().nonnegative(),
  maxAttempts: z.number().int().positive().default(3),
  lastErrorOutput: z.string(),
  previousReflections: z.array(z.string()).default([])
}).strict();

export const AgentsReflexionSelfHealingRetryLoopOutputSchema = z.object({
  critique: z.string(),
  nextActionPlan: z.string(),
  shouldContinue: z.boolean(),
  isMaxAttemptsReached: z.boolean()
}).strict();

export type TAgentsReflexionSelfHealingRetryLoopInput = z.infer<typeof AgentsReflexionSelfHealingRetryLoopInputSchema>;
export type TAgentsReflexionSelfHealingRetryLoopOutput = z.infer<typeof AgentsReflexionSelfHealingRetryLoopOutputSchema>;
```

## 3. Procedimento de Execução & Algoritmo
1. Analisa o diagnóstico de erro identificando se a falha decorre de lógica, sintaxe ou restrições de contrato.
2. Sintetiza uma crítica concisa apontando o equívoco exato cometido na tentativa anterior.
3. Consulta o histórico de reflexões para garantir que a nova hipótese não repita abordagens já frustradas.
4. Formula o plano corretivo para a próxima tentativa ou encerra com relatório forense caso o teto seja atingido.

## 4. Guardrails & Invariantes de Segurança
Impor limite estrito de no máximo 3 tentativas de reflexão para prevenir loops infinitos e consumo excessivo de tokens.
