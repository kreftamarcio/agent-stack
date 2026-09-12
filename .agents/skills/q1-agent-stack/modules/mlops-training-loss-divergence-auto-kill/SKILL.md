---
name: mlops-training-loss-divergence-auto-kill
description: "Monitor de convergência com interrupção automática de jobs de treino perante divergência de loss ou aparecimento de gradientes NaN/Inf."
domain: mlops
status: unverified
source_repo: kreftamarcio/q1-agent-stack@1b359a22266ee4cbd73ae6c7d288d726b172d417:.agents/skills/q1-agent-stack/modules/mlops-training-loss-divergence-auto-kill/SKILL.md
license: MIT
---

# Mlops Training Loss Divergence Auto Kill

Inspeciona as métricas de loss a cada N passos e mata o processo antes de desperdiçar horas de computação perante instabilidade numérica.

## 1. Gatilhos de Ativação & Recusa
- **Quando Usar:** Treinamento contínuo em nuvem de modelos caros com checkpoints frequentes.
- **Quando Recusar:** Execuções de depuração local com passo a passo manual.

## 2. Contrato de Entrada e Saída (TypeScript / Zod)
```typescript
import { z } from "zod";

export const MlopsTrainingLossDivergenceAutoKillInputSchema = z.object({
  currentLoss: z.number(),
  previousLoss: z.number(),
  gradientNorm: z.number(),
  stepIndex: z.number().int().nonnegative()
}).strict();

export const MlopsTrainingLossDivergenceAutoKillOutputSchema = z.object({
  shouldAbortTraining: z.boolean(),
  failureReason: z.string().nullable(),
  lastGoodCheckpointStep: z.number().int().nullable()
}).strict();

export type TMlopsTrainingLossDivergenceAutoKillInput = z.infer<typeof MlopsTrainingLossDivergenceAutoKillInputSchema>;
export type TMlopsTrainingLossDivergenceAutoKillOutput = z.infer<typeof MlopsTrainingLossDivergenceAutoKillOutputSchema>;
```

## 3. Procedimento de Execução & Algoritmo
1. Checa se o valor de loss é NaN ou infinito.
2. Mede se a norma do gradiente explodiu além do limiar seguro de corte.
3. Se o loss subir abruptamente por múltiplos passos consecutivos indicando divergência catastrófica, envia sinal SIGTERM ao job.
4. Restaura o job a partir do último checkpoint estável com taxa de aprendizado reduzida.

## 4. Guardrails & Invariantes de Segurança
Jobs que emitem gradientes NaN devem ser interrompidos no exato passo da falha para conter desperdício de recursos.
