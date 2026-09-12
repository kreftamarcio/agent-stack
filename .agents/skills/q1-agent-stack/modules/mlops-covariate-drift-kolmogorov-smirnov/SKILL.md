---
name: mlops-covariate-drift-kolmogorov-smirnov
description: "Detecção contínua de desvio de covariáveis nas variáveis de entrada via teste estatístico de Kolmogorov-Smirnov e distância de Wasserstein."
domain: mlops
status: unverified
source_repo: kreftamarcio/q1-agent-stack@1b359a22266ee4cbd73ae6c7d288d726b172d417:.agents/skills/q1-agent-stack/modules/mlops-covariate-drift-kolmogorov-smirnov/SKILL.md
license: MIT
---

# Mlops Covariate Drift Kolmogorov Smirnov

Compara a distribuição empírica cumulativa das features de inferência em produção contra a distribuição da partição de validação.

## 1. Gatilhos de Ativação & Recusa
- **Quando Usar:** Monitoramento de drift de features contínuas em pipelines de inferência de missão crítica.
- **Quando Recusar:** Variáveis puramente categóricas de cardinalidade discreta (usar teste Chi-quadrado).

## 2. Contrato de Entrada e Saída (TypeScript / Zod)
```typescript
import { z } from "zod";

export const MlopsCovariateDriftKolmogorovSmirnovInputSchema = z.object({
  featureName: z.string(),
  baselineDistribution: z.array(z.number()).min(50),
  productionSample: z.array(z.number()).min(50),
  alphaSignificance: z.number().min(0.001).max(0.1).default(0.05)
}).strict();

export const MlopsCovariateDriftKolmogorovSmirnovOutputSchema = z.object({
  hasDrift: z.boolean(),
  ksStatistic: z.number().min(0).max(1),
  pValue: z.number().min(0).max(1),
  wassersteinDistance: z.number().nonnegative()
}).strict();

export type TMlopsCovariateDriftKolmogorovSmirnovInput = z.infer<typeof MlopsCovariateDriftKolmogorovSmirnovInputSchema>;
export type TMlopsCovariateDriftKolmogorovSmirnovOutput = z.infer<typeof MlopsCovariateDriftKolmogorovSmirnovOutputSchema>;
```

## 3. Procedimento de Execução & Algoritmo
1. Ordena os vetores de referência e de produção.
2. Computa as distribuições empíricas cumulativas (eCDF).
3. Calcula a diferença máxima absoluta (estatística D de KS).
4. Se pValue < alphaSignificance, declara deriva estatística de covariáveis.

## 4. Guardrails & Invariantes de Segurança
Se p-valor indicar drift significativo, o sistema deve emitir alerta para re-treinamento de modelo.
