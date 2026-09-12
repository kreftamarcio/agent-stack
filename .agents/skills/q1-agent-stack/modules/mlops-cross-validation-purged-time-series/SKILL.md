---
name: mlops-cross-validation-purged-time-series
description: "Validação cruzada com expurgo de sobreposição temporal (Purged & Embargoed K-Fold) para dados financeiros e séries temporais."
domain: mlops
status: unverified
source_repo: sheenabrantleybfl8f-png/ski@1b359a22266ee4cbd73ae6c7d288d726b172d417:.agents/skills/q1-agent-stack/modules/mlops-cross-validation-purged-time-series/SKILL.md
license: MIT
---

# Mlops Cross Validation Purged Time Series

Elimina dados adjacentes às fronteiras de treino e teste para impedir que a persistência de autocorrelação gere métricas de performance ilusórias.

## 1. Gatilhos de Ativação & Recusa
- **Quando Usar:** Modelagem quantitativa financeira, previsão de demanda e sinais de mercado com alta dependência temporal.
- **Quando Recusar:** Dados independentes e identicamente distribuídos (i.i.d.) de classificação de imagem ou texto comum.

## 2. Contrato de Entrada e Saída (TypeScript / Zod)
```typescript
import { z } from "zod";

export const MlopsCrossValidationPurgedTimeSeriesInputSchema = z.object({
  totalTimeSteps: z.number().int().positive(),
  nSplits: z.number().int().min(2).default(5),
  embargoPeriodSteps: z.number().int().nonnegative().default(10)
}).strict();

export const MlopsCrossValidationPurgedTimeSeriesOutputSchema = z.object({
  splitsIndices: z.array(z.object({
    splitIndex: z.number().int(),
    trainIndicesCount: z.number().int(),
    testIndicesCount: z.number().int(),
    purgedIndicesCount: z.number().int()
  })),
  leakageImmune: z.boolean()
}).strict();

export type TMlopsCrossValidationPurgedTimeSeriesInput = z.infer<typeof MlopsCrossValidationPurgedTimeSeriesInputSchema>;
export type TMlopsCrossValidationPurgedTimeSeriesOutput = z.infer<typeof MlopsCrossValidationPurgedTimeSeriesOutputSchema>;
```

## 3. Procedimento de Execução & Algoritmo
1. Segmenta o eixo temporal em K dobras ordenadas.
2. Para cada dobra de teste, identifica os dados de treino cujos horizontes de previsão se sobrepõem.
3. Remove (purga) os registros sobrepostos da base de treino.
4. Aplica período adicional de embargo temporal após o fim do conjunto de teste.

## 4. Guardrails & Invariantes de Segurança
Proibido utilizar validação cruzada aleatória tradicional (K-Fold padrão) em dados de séries temporais.
