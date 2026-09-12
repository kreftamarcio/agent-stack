---
name: mlops-model-cold-start-pre-warming-manager
description: "Pré-aquecimento preditivo de pods de inferência em GPU antecipando picos de tráfego baseados em histórico sazonal."
domain: mlops
status: unverified
source_repo: sheenabrantleybfl8f-png/ski@1b359a22266ee4cbd73ae6c7d288d726b172d417:.agents/skills/q1-agent-stack/modules/mlops-model-cold-start-pre-warming-manager/SKILL.md
license: MIT
---

# Mlops Model Cold Start Pre Warming Manager

Provisiona e pré-aquece modelos na VRAM antes do início de horários de pico, eliminando a latência de partida a frio de minutos.

## 1. Gatilhos de Ativação & Recusa
- **Quando Usar:** Infraestruturas serverless ou escaláveis de GPU onde modelos grandes levam 30-120 segundos para carregar pesos.
- **Quando Recusar:** Serviços com alocação estática 24/7 sem autoscaling.

## 2. Contrato de Entrada e Saída (TypeScript / Zod)
```typescript
import { z } from "zod";

export const MlopsModelColdStartPreWarmingManagerInputSchema = z.object({
  clusterCurrentReplicas: z.number().int().positive(),
  projectedTrafficMultiplier: z.number().positive(),
  timeToPeakMinutes: z.number().positive()
}).strict();

export const MlopsModelColdStartPreWarmingManagerOutputSchema = z.object({
  targetReplicasCount: z.number().int().positive(),
  preWarmingActionTriggered: z.boolean(),
  readyAtMinute: z.number().positive()
}).strict();

export type TMlopsModelColdStartPreWarmingManagerInput = z.infer<typeof MlopsModelColdStartPreWarmingManagerInputSchema>;
export type TMlopsModelColdStartPreWarmingManagerOutput = z.infer<typeof MlopsModelColdStartPreWarmingManagerOutputSchema>;
```

## 3. Procedimento de Execução & Algoritmo
1. Cruza a telemetria em tempo real com o padrão histórico sazonal daquele dia e horário.
2. Se a projeção de tráfego indicar salto iminente, calcula o número de réplicas necessárias.
3. Dispara o provisionamento dos pods 10 minutos antes do pico projetado.
4. Dispara requisições de dummy forward pass para carregar pesos e compilar kernels CUDA.

## 4. Guardrails & Invariantes de Segurança
Pods pré-aquecidos devem validar readiness probe antes de receber tráfego real de produção.
