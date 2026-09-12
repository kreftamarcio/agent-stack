---
name: mlops-outlier-detection-isolation-forest
description: "Detecção não supervisionada de registros anômalos em dados de inferência usando algoritmo de Floresta de Isolamento (Isolation Forest)."
domain: mlops
status: unverified
source_repo: kreftamarcio/q1-agent-stack@1b359a22266ee4cbd73ae6c7d288d726b172d417:.agents/skills/q1-agent-stack/modules/mlops-outlier-detection-isolation-forest/SKILL.md
license: MIT
---

# Mlops Outlier Detection Isolation Forest

Isola anomalias construindo árvores de decisão aleatórias onde pontos discrepantes possuem caminhos de isolamento significativamente mais curtos.

## 1. Gatilhos de Ativação & Recusa
- **Quando Usar:** Filtragem de requisições maliciosas, ataques de evasão e dados corrompidos de sensores.
- **Quando Recusar:** Dados onde a distribuição das classes anômalas é perfeitamente balanceada e conhecida a priori.

## 2. Contrato de Entrada e Saída (TypeScript / Zod)
```typescript
import { z } from "zod";

export const MlopsOutlierDetectionIsolationForestInputSchema = z.object({
  featureVector: z.array(z.number()),
  contaminationRate: z.number().min(0.001).max(0.2).default(0.01)
}).strict();

export const MlopsOutlierDetectionIsolationForestOutputSchema = z.object({
  isAnomaly: z.boolean(),
  anomalyScore: z.number().min(-1).max(1),
  averagePathLength: z.number().nonnegative()
}).strict();

export type TMlopsOutlierDetectionIsolationForestInput = z.infer<typeof MlopsOutlierDetectionIsolationForestInputSchema>;
export type TMlopsOutlierDetectionIsolationForestOutput = z.infer<typeof MlopsOutlierDetectionIsolationForestOutputSchema>;
```

## 3. Procedimento de Execução & Algoritmo
1. Passa o vetor de features pelas árvores da floresta de isolamento.
2. Calcula a média do comprimento de caminho de isolamento de cada registro.
3. Computa o score de anomalia normalizado.
4. Classifica registros com score negativo como anomalias.

## 4. Guardrails & Invariantes de Segurança
Registros anômalos são isolados em fila de quarentena para inspeção técnica.
