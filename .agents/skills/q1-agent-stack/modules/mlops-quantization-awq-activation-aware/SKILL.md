---
name: mlops-quantization-awq-activation-aware
description: "Quantização inteira de 4 bits ponderada por ativações críticas (AWQ) preservando a perplexidade e raciocínio de LLMs."
domain: mlops
status: unverified
source_repo: kreftamarcio/q1-agent-stack@1b359a22266ee4cbd73ae6c7d288d726b172d417:.agents/skills/q1-agent-stack/modules/mlops-quantization-awq-activation-aware/SKILL.md
license: MIT
---

# Mlops Quantization Awq Activation Aware

Identifica o 1% dos pesos com maiores ativações de canal e os protege da quantização ruidosa, quantizando o restante em INT4.

## 1. Gatilhos de Ativação & Recusa
- **Quando Usar:** Compactação de modelos de linguagem para execução de alta vazão em GPUs com memória restrita.
- **Quando Recusar:** Modelos pequenos onde o ganho de memória de INT4 não justifica o custo computacional de quantização.

## 2. Contrato de Entrada e Saída (TypeScript / Zod)
```typescript
import { z } from "zod";

export const MlopsQuantizationAwqActivationAwareInputSchema = z.object({
  modelWeightsPath: z.string(),
  targetBits: z.literal(4),
  salientWeightRatio: z.number().min(0.001).max(0.05).default(0.01)
}).strict();

export const MlopsQuantizationAwqActivationAwareOutputSchema = z.object({
  quantizedEnginePath: z.string(),
  memoryFootprintReductionRatio: z.number().min(0.5).max(0.85),
  perplexityDelta: z.number().nonnegative()
}).strict();

export type TMlopsQuantizationAwqActivationAwareInput = z.infer<typeof MlopsQuantizationAwqActivationAwareInputSchema>;
export type TMlopsQuantizationAwqActivationAwareOutput = z.infer<typeof MlopsQuantizationAwqActivationAwareOutputSchema>;
```

## 3. Procedimento de Execução & Algoritmo
1. Passa conjunto de calibração para capturar matrizes de ativação por camada.
2. Computa a magnitude de ativação por canal identificando pesos salientes.
3. Aplica escalonamento de pesos para minimizar erro de quantização relativo.
4. Grava pesos quantizados em formato de engine acelerado.

## 4. Guardrails & Invariantes de Segurança
Se o aumento de perplexidade após a quantização exceder o limite aceitável, o processo é abortado.
