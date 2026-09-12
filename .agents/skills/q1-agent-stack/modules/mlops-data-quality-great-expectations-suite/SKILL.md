---
name: mlops-data-quality-great-expectations-suite
description: "Validação de esquemas, distribuições estatísticas e integridade de dados em pipelines de treino usando suites de expectativas."
domain: mlops
status: unverified
source_repo: kreftamarcio/q1-agent-stack@1b359a22266ee4cbd73ae6c7d288d726b172d417:.agents/skills/q1-agent-stack/modules/mlops-data-quality-great-expectations-suite/SKILL.md
license: MIT
---

# Mlops Data Quality Great Expectations Suite

Executa conjunto de asserções declarativas sobre os dados de entrada (não nulos, limites numéricos, regex, completude) antes do treino.

## 1. Gatilhos de Ativação & Recusa
- **Quando Usar:** Etapa de ingestão de dados e pré-processamento de datasets de treinamento e avaliação.
- **Quando Recusar:** Inspeção manual exploratória ad-hoc de dados.

## 2. Contrato de Entrada e Saída (TypeScript / Zod)
```typescript
import { z } from "zod";

export const MlopsDataQualityGreatExpectationsSuiteInputSchema = z.object({
  datasetPath: z.string(),
  suiteName: z.string(),
  failFast: z.boolean().default(true)
}).strict();

export const MlopsDataQualityGreatExpectationsSuiteOutputSchema = z.object({
  allExpectationsMet: z.boolean(),
  failedExpectations: z.array(z.object({
    expectationType: z.string(),
    column: z.string(),
    observedValue: z.any()
  })),
  evaluatedExpectationsCount: z.number().int().positive()
}).strict();

export type TMlopsDataQualityGreatExpectationsSuiteInput = z.infer<typeof MlopsDataQualityGreatExpectationsSuiteInputSchema>;
export type TMlopsDataQualityGreatExpectationsSuiteOutput = z.infer<typeof MlopsDataQualityGreatExpectationsSuiteOutputSchema>;
```

## 3. Procedimento de Execução & Algoritmo
1. Carrega o suite de validação de qualidade de dados configurado.
2. Executa cada expectativa contra a partição de dados.
3. Compila relatório de conformidade e falhas.
4. Se failFast=true e houver falha, aborta o pipeline de treino imediatamente.

## 4. Guardrails & Invariantes de Segurança
Datasets de treino reprovados em qualidade de dados são impedidos de iniciar o treinamento.
