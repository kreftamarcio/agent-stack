---
name: mlops-automated-hyperparameter-bayesian-optuna
description: "Otimização autônoma de hiperparâmetros com estimador TPE e poda antecipada de tentativas estagnadas."
domain: mlops
status: unverified
source_repo: sheenabrantleybfl8f-png/ski@1b359a22266ee4cbd73ae6c7d288d726b172d417:.agents/skills/q1-agent-stack/modules/mlops-automated-hyperparameter-bayesian-optuna/SKILL.md
license: MIT
---

# Mlops Automated Hyperparameter Bayesian Optuna

Explora o espaço de hiperparâmetros (taxa de aprendizado, peso de decaimento, dropout) maximizando a métrica alvo com parada rápida de runs ruins.

## 1. Gatilhos de Ativação & Recusa
- **Quando Usar:** Treinamento automatizado de modelos com espaço de busca complexo e custo computacional significativo.
- **Quando Recusar:** Buscas com apenas 2 hiperparâmetros discretos onde grid search exaustivo é trivial.

## 2. Contrato de Entrada e Saída (TypeScript / Zod)
```typescript
import { z } from "zod";

export const MlopsAutomatedHyperparameterBayesianOptunaInputSchema = z.object({
  metricName: z.string(),
  direction: z.enum(["maximize", "minimize"]),
  totalTrials: z.number().int().min(5).max(100).default(20)
}).strict();

export const MlopsAutomatedHyperparameterBayesianOptunaOutputSchema = z.object({
  bestParams: z.record(z.any()),
  bestScore: z.number(),
  prunedTrialsCount: z.number().int().nonnegative()
}).strict();

export type TMlopsAutomatedHyperparameterBayesianOptunaInput = z.infer<typeof MlopsAutomatedHyperparameterBayesianOptunaInputSchema>;
export type TMlopsAutomatedHyperparameterBayesianOptunaOutput = z.infer<typeof MlopsAutomatedHyperparameterBayesianOptunaOutputSchema>;
```

## 3. Procedimento de Execução & Algoritmo
1. Inicializa o estimador bayesiano de Parzen com amostragem inicial aleatória.
2. Sugere o próximo conjunto de parâmetros baseado nas tentativas de melhor resultado.
3. Inicia o treino e avalia a métrica de validação a cada época.
4. Aciona podador assíncrono perante tentativas cujo resultado intermediário fique abaixo da mediana histórica.

## 4. Guardrails & Invariantes de Segurança
O otimizador deve respeitar o limite máximo estrito de tentativas e horas de GPU pré-alocadas.
