---
name: mlops-active-learning-uncertainty-sampler
description: "Amostragem ativa por incerteza (Active Learning) selecionando as predições de menor confiança para rotulagem humana prioritária."
domain: mlops
status: unverified
source_repo: kreftamarcio/q1-agent-stack@1b359a22266ee4cbd73ae6c7d288d726b172d417:.agents/skills/q1-agent-stack/modules/mlops-active-learning-uncertainty-sampler/SKILL.md
license: MIT
---

# Mlops Active Learning Uncertainty Sampler

Identifica registros onde a entropia de predição é máxima para enriquecer o conjunto de treino onde o modelo tem maior ganho marginal.

## 1. Gatilhos de Ativação & Recusa
- **Quando Usar:** Otimização de orçamento de anotação humana em bases não rotuladas massivas.
- **Quando Recusar:** Conjuntos de dados onde todos os dados já possuem rótulos confiáveis.

## 2. Contrato de Entrada e Saída (TypeScript / Zod)
```typescript
import { z } from "zod";

export const MlopsActiveLearningUncertaintySamplerInputSchema = z.object({
  predictionProbabilities: z.array(z.number().min(0).max(1)).min(2),
  samplingBudget: z.number().int().positive()
}).strict();

export const MlopsActiveLearningUncertaintySamplerOutputSchema = z.object({
  uncertaintyScore: z.number().nonnegative(),
  shouldSendToHumanAnnotator: z.boolean(),
  priorityRank: z.number().int().positive()
}).strict();

export type TMlopsActiveLearningUncertaintySamplerInput = z.infer<typeof MlopsActiveLearningUncertaintySamplerInputSchema>;
export type TMlopsActiveLearningUncertaintySamplerOutput = z.infer<typeof MlopsActiveLearningUncertaintySamplerOutputSchema>;
```

## 3. Procedimento de Execução & Algoritmo
1. Calcula a incerteza de margem (diferença entre as duas maiores probabilidades).
2. Calcula a entropia de Shannon sobre a distribuição de probabilidades das classes.
3. Ordena os registros não rotulados pela maior entropia.
4. Aloca as N amostras prioritárias para a fila dos anotadores humanos.

## 4. Guardrails & Invariantes de Segurança
Apenas amostras que agregam ganho informacional comprovado são enviadas para anotação humana paga.
