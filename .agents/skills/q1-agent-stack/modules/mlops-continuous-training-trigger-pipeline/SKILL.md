---
name: mlops-continuous-training-trigger-pipeline
description: "Disparador de pipelines de re-treinamento contínuo ou fine-tuning adaptativo baseado em métricas de deriva e volume de novos dados."
domain: mlops
status: unverified
source_repo: sheenabrantleybfl8f-png/ski@1b359a22266ee4cbd73ae6c7d288d726b172d417:.agents/skills/q1-agent-stack/modules/mlops-continuous-training-trigger-pipeline/SKILL.md
license: MIT
---

# Mlops Continuous Training Trigger Pipeline

Avalia o acúmulo de novas amostras rotuladas e alertas de degradação de acurácia para disparar pipelines de treino de forma autônoma.

## 1. Gatilhos de Ativação & Recusa
- **Quando Usar:** Modelos operando em domínios dinâmicos com fluxo contínuo de feedback e novos dados.
- **Quando Recusar:** Modelos fundacionais gigantes cujo custo de re-treino é proibitivo para acionamento automático.

## 2. Contrato de Entrada e Saída (TypeScript / Zod)
```typescript
import { z } from "zod";

export const MlopsContinuousTrainingTriggerPipelineInputSchema = z.object({
  accumulatedSamplesCount: z.number().int().nonnegative(),
  driftSeverityScore: z.number().min(0).max(1),
  minSamplesForRetrain: z.number().int().positive()
}).strict();

export const MlopsContinuousTrainingTriggerPipelineOutputSchema = z.object({
  triggerRetraining: z.boolean(),
  triggerReason: z.string().nullable(),
  pipelineJobId: z.string().uuid().nullable()
}).strict();

export type TMlopsContinuousTrainingTriggerPipelineInput = z.infer<typeof MlopsContinuousTrainingTriggerPipelineInputSchema>;
export type TMlopsContinuousTrainingTriggerPipelineOutput = z.infer<typeof MlopsContinuousTrainingTriggerPipelineOutputSchema>;
```

## 3. Procedimento de Execução & Algoritmo
1. Verifica se o volume de novas amostras homologadas atingiu a cota mínima.
2. Avalia se a severidade de drift acumulado justifica a computação de treino.
3. Se os critérios forem satisfeitos, provisiona job em fila de execução de treino.
4. Registra evento de trigger nos logs de MLOps.

## 4. Guardrails & Invariantes de Segurança
Disparos automáticos devem possuir travas de rate-limiting diário para prevenir explosão de custos em nuvem.
