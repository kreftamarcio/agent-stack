---
name: mlops-distributed-training-gradient-checkpointing
description: "Redução drástica de consumo de VRAM em treinamento distribuído através de recomputação estratégica de ativações no backward pass."
domain: mlops
status: unverified
source_repo: kreftamarcio/q1-agent-stack@1b359a22266ee4cbd73ae6c7d288d726b172d417:.agents/skills/q1-agent-stack/modules/mlops-distributed-training-gradient-checkpointing/SKILL.md
license: MIT
---

# Mlops Distributed Training Gradient Checkpointing

Descarta a maioria das ativações intermediárias na passagem forward e as recomputa sob demanda na passagem backward para permitir lotes maiores.

## 1. Gatilhos de Ativação & Recusa
- **Quando Usar:** Fine-tuning e treinamento de modelos de linguagem que excedem a capacidade de VRAM em batch sizes desejados.
- **Quando Recusar:** Modelos pequenos que cabem confortavelmente na memória sem risco de OOM.

## 2. Contrato de Entrada e Saída (TypeScript / Zod)
```typescript
import { z } from "zod";

export const MlopsDistributedTrainingGradientCheckpointingInputSchema = z.object({
  modelTotalLayers: z.number().int().positive(),
  checkpointInterval: z.number().int().positive().default(2),
  currentBatchSize: z.number().int().positive()
}).strict();

export const MlopsDistributedTrainingGradientCheckpointingOutputSchema = z.object({
  vramSavedPercent: z.number().min(20).max(70),
  computationalOverheadPercent: z.number().min(10).max(35),
  enabledLayersCount: z.number().int().positive()
}).strict();

export type TMlopsDistributedTrainingGradientCheckpointingInput = z.infer<typeof MlopsDistributedTrainingGradientCheckpointingInputSchema>;
export type TMlopsDistributedTrainingGradientCheckpointingOutput = z.infer<typeof MlopsDistributedTrainingGradientCheckpointingOutputSchema>;
```

## 3. Procedimento de Execução & Algoritmo
1. Seleciona os módulos de atenção e feed-forward onde as ativações têm maior pegada de memória.
2. Envolve os blocos de camadas com decorators de checkpointing.
3. Configura a rotina de descarte e recomputação automática no runtime PyTorch.
4. Ajusta o batch size para explorar a memória liberada.

## 4. Guardrails & Invariantes de Segurança
O overhead computacional adicional não deve exceder 35% do tempo total de execução por época.
