---
name: mlops-model-pruning-magnitude-structured
description: "Poda estruturada de canais e cabeças de atenção por magnitude preservando performance e acelerando inferência de hardware."
domain: mlops
status: unverified
source_repo: kreftamarcio/q1-agent-stack@1b359a22266ee4cbd73ae6c7d288d726b172d417:.agents/skills/q1-agent-stack/modules/mlops-model-pruning-magnitude-structured/SKILL.md
license: MIT
---

# Mlops Model Pruning Magnitude Structured

Remove canais inteiros de convolução ou cabeças de atenção completas cuja norma L1/L2 é negligenciável para reduzir FLOPs reais.

## 1. Gatilhos de Ativação & Recusa
- **Quando Usar:** Otimização de modelos para edge devices, dispositivos móveis e aceleração de latência.
- **Quando Recusar:** Poda não estruturada esparsa em hardware que não possui aceleração nativa de matrizes esparsas.

## 2. Contrato de Entrada e Saída (TypeScript / Zod)
```typescript
import { z } from "zod";

export const MlopsModelPruningMagnitudeStructuredInputSchema = z.object({
  targetPruningRatio: z.number().min(0.05).max(0.5),
  normType: z.enum(["L1", "L2"]).default("L1"),
  fineTuningEpochsAfterPrune: z.number().int().min(1).default(3)
}).strict();

export const MlopsModelPruningMagnitudeStructuredOutputSchema = z.object({
  actualPrunedRatio: z.number().min(0).max(1),
  flopsReductionPercent: z.number().positive(),
  accuracyRetainedPercent: z.number().min(0).max(100)
}).strict();

export type TMlopsModelPruningMagnitudeStructuredInput = z.infer<typeof MlopsModelPruningMagnitudeStructuredInputSchema>;
export type TMlopsModelPruningMagnitudeStructuredOutput = z.infer<typeof MlopsModelPruningMagnitudeStructuredOutputSchema>;
```

## 3. Procedimento de Execução & Algoritmo
1. Avalia a magnitude média dos pesos de cada canal ou cabeça de atenção.
2. Ordena os canais por relevância e zera as conexões do percentual de menor impacto.
3. Compacta as matrizes eliminando os canais podados da arquitetura física.
4. Executa fine-tuning rápido de calibração para recuperar estabilidade.

## 4. Guardrails & Invariantes de Segurança
Se a perda de acurácia pós-poda e fine-tuning exceder 2%, a taxa de poda deve ser reduzida.
