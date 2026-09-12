---
name: anti-hallucination-synthetic-dataset-contamination-scrubber
description: "Varredura e purga de dados sintéticos alucinados em datasets de treinamento, fine-tuning e RAG pré-indexação."
domain: anti-hallucination
status: unverified
source_repo: sheenabrantleybfl8f-png/ski@f4f8be29b129502aecb8624940530915f04c380f:.agents/skills/q1-agent-stack/modules/anti-hallucination-synthetic-dataset-contamination-scrubber/SKILL.md
license: MIT
---

# Anti Hallucination Synthetic Dataset Contamination Scrubber

Filtra amostras de dados sintéticos gerados por LLMs detectando padrões degenerados, repetições mecânicas e fatos não fundamentados.

## 1. Gatilhos de Ativação & Recusa
- **Quando Usar:** Pipelines de curadoria de dados para treinamento de modelos de linguagem e RAG.
- **Quando Recusar:** Datasets inteiramente humanos com curadoria manual comprovada.

## 2. Contrato de Entrada e Saída (TypeScript / Zod)
```typescript
import { z } from "zod";

export const AntiHallucinationSyntheticDatasetContaminationScrubberInputSchema = z.object({
  datasetSample: z.string(),
  sourceGroundingRef: z.string().optional()
}).strict();

export const AntiHallucinationSyntheticDatasetContaminationScrubberOutputSchema = z.object({
  isContaminated: z.boolean(),
  contaminationScore: z.number().min(0).max(1),
  scrubReason: z.string().nullable()
}).strict();

export type TAntiHallucinationSyntheticDatasetContaminationScrubberInput = z.infer<typeof AntiHallucinationSyntheticDatasetContaminationScrubberInputSchema>;
export type TAntiHallucinationSyntheticDatasetContaminationScrubberOutput = z.infer<typeof AntiHallucinationSyntheticDatasetContaminationScrubberOutputSchema>;
```

## 3. Procedimento de Execução & Algoritmo
1. Avalia métricas de repetitividade n-gram e padrões de geração artificial clichê.
2. Cruza asserções de fatos contra base de referência confiável.
3. Se contiver alucinações estruturais, rejeita a amostra do pipeline.
4. Registra métricas de pureza do corpus.

## 4. Guardrails & Invariantes de Segurança
Amostras com contaminação detectada são descartadas para evitar contaminação cumulativa de modelos subsequentes.
