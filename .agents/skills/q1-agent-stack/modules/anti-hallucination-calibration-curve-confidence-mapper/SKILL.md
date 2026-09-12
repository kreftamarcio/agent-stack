---
name: anti-hallucination-calibration-curve-confidence-mapper
description: "Mapeamento e calibração de probabilidades de confiança que correlaciona o score do modelo com a precisão empírica real."
domain: anti-hallucination
status: unverified
source_repo: sheenabrantleybfl8f-png/ski@f4f8be29b129502aecb8624940530915f04c380f:.agents/skills/q1-agent-stack/modules/anti-hallucination-calibration-curve-confidence-mapper/SKILL.md
license: MIT
---

# Anti Hallucination Calibration Curve Confidence Mapper

Ajusta as probabilidades nominais do LLM aplicando scaling de temperatura ou regressão isotônica para obter calibração confiável.

## 1. Gatilhos de Ativação & Recusa
- **Quando Usar:** Classificações de risco onde a probabilidade reportada deve refletir a frequência real observada.
- **Quando Recusar:** Geração de texto aberta sem necessidade de estimativa probabilística calibrada.

## 2. Contrato de Entrada e Saída (TypeScript / Zod)
```typescript
import { z } from "zod";

export const AntiHallucinationCalibrationCurveConfidenceMapperInputSchema = z.object({
  rawConfidenceScore: z.number().min(0).max(1),
  calibrationParameters: z.object({
    temperature: z.number().positive(),
    intercept: z.number()
  })
}).strict();

export const AntiHallucinationCalibrationCurveConfidenceMapperOutputSchema = z.object({
  calibratedProbability: z.number().min(0).max(1),
  expectedCalibrationError: z.number().nonnegative(),
  reliabilityBucket: z.string()
}).strict();

export type TAntiHallucinationCalibrationCurveConfidenceMapperInput = z.infer<typeof AntiHallucinationCalibrationCurveConfidenceMapperInputSchema>;
export type TAntiHallucinationCalibrationCurveConfidenceMapperOutput = z.infer<typeof AntiHallucinationCalibrationCurveConfidenceMapperOutputSchema>;
```

## 3. Procedimento de Execução & Algoritmo
1. Aplica a transformação de calibração sobre o logit bruto do modelo.
2. Ajusta desvios sistemáticos de excesso de confiança (overconfidence).
3. Categoriza a probabilidade em faixas de confiabilidade estatística validada.
4. Emite a probabilidade calibrada final.

## 4. Guardrails & Invariantes de Segurança
Modelos descalibrados com histórico de excesso de confiança sofrem penalização determinística nos limiares de decisão.
