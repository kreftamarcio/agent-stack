---
name: mlops-canary-rollout-bayesian-stopping-rule
description: "Rollout progressivo canário com teste estatístico Bayesiano e regra de parada antecipada perante degradação de métricas de conversão."
domain: mlops
status: unverified
source_repo: kreftamarcio/q1-agent-stack@1b359a22266ee4cbd73ae6c7d288d726b172d417:.agents/skills/q1-agent-stack/modules/mlops-canary-rollout-bayesian-stopping-rule/SKILL.md
license: MIT
---

# Mlops Canary Rollout Bayesian Stopping Rule

Aumenta gradativamente a porcentagem de tráfego (1%, 5%, 25%, 50%, 100%) monitorando a probabilidade de que o modelo candidato seja inferior ao atual.

## 1. Gatilhos de Ativação & Recusa
- **Quando Usar:** Substituição de modelos de recomendação, ranking e conversão com impacto direto em receita.
- **Quando Recusar:** Trocas de infraestrutura puramente binárias que não admitem divisão fracionária de tráfego.

## 2. Contrato de Entrada e Saída (TypeScript / Zod)
```typescript
import { z } from "zod";

export const MlopsCanaryRolloutBayesianStoppingRuleInputSchema = z.object({
  baselineSuccesses: z.number().int().nonnegative(),
  baselineTrials: z.number().int().positive(),
  canarySuccesses: z.number().int().nonnegative(),
  canaryTrials: z.number().int().positive()
}).strict();

export const MlopsCanaryRolloutBayesianStoppingRuleOutputSchema = z.object({
  canaryTrafficPercent: z.number().min(0).max(100),
  probCanaryBetter: z.number().min(0).max(1),
  action: z.enum(["EXPAND", "MAINTAIN", "ROLLBACK", "PROMOTE"])
}).strict();

export type TMlopsCanaryRolloutBayesianStoppingRuleInput = z.infer<typeof MlopsCanaryRolloutBayesianStoppingRuleInputSchema>;
export type TMlopsCanaryRolloutBayesianStoppingRuleOutput = z.infer<typeof MlopsCanaryRolloutBayesianStoppingRuleOutputSchema>;
```

## 3. Procedimento de Execução & Algoritmo
1. Modela distribuições Beta posteriores para baseline e canário.
2. Calcula a probabilidade P(Canary > Baseline) via simulação de Monte Carlo ou integração analítica.
3. Se P(Canary < Baseline) > 0.95, dispara regra de parada antecipada com rollback imediato.
4. Se P(Canary > Baseline) > 0.95 com volume estatístico suficiente, expande ou promove o modelo.

## 4. Guardrails & Invariantes de Segurança
Degradações estatisticamente comprovadas acionam rollback imediato sem esperar término do período planejado.
