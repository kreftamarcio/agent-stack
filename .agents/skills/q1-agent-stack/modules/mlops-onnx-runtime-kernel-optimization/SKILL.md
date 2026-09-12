---
name: mlops-onnx-runtime-kernel-optimization
description: "Otimização de kernels de inferência e quantização estática INT8 com runtime aberto ONNX para portabilidade de hardware."
domain: mlops
status: unverified
source_repo: sheenabrantleybfl8f-png/ski@1b359a22266ee4cbd73ae6c7d288d726b172d417:.agents/skills/q1-agent-stack/modules/mlops-onnx-runtime-kernel-optimization/SKILL.md
license: MIT
---

# Mlops Onnx Runtime Kernel Optimization

Converte grafos de modelos para o padrão ONNX, aplicando fusão de nós, eliminação de constantes e quantização estática.

## 1. Gatilhos de Ativação & Recusa
- **Quando Usar:** Deploy de modelos em ambientes de CPU Intel/AMD com aceleração AVX-512 ou em ambientes cross-cloud agnósticos.
- **Quando Recusar:** Modelos que utilizam operadores customizados de PyTorch sem implementação no padrão ONNX.

## 2. Contrato de Entrada e Saída (TypeScript / Zod)
```typescript
import { z } from "zod";

export const MlopsOnnxRuntimeKernelOptimizationInputSchema = z.object({
  onnxModelPath: z.string(),
  optimizationLevel: z.enum(["basic", "extended", "all"]).default("all"),
  enableInt8Quantization: z.boolean().default(true)
}).strict();

export const MlopsOnnxRuntimeKernelOptimizationOutputSchema = z.object({
  optimizedModelPath: z.string(),
  speedupFactor: z.number().positive(),
  optimizationSuccessful: z.boolean()
}).strict();

export type TMlopsOnnxRuntimeKernelOptimizationInput = z.infer<typeof MlopsOnnxRuntimeKernelOptimizationInputSchema>;
export type TMlopsOnnxRuntimeKernelOptimizationOutput = z.infer<typeof MlopsOnnxRuntimeKernelOptimizationOutputSchema>;
```

## 3. Procedimento de Execução & Algoritmo
1. Valida o grafo ONNX contra o spec oficial.
2. Executa o otimizador de grafos fundindo camadas lineares e ativações consecutivas.
3. Executa calibração com dados representativos se INT8 estiver habilitado.
4. Salva o artefato otimizado pronto para execução rápida.

## 4. Guardrails & Invariantes de Segurança
Modelos convertidos devem passar em teste de paridade numérica contra o modelo original garantindo erro relativo < 0.1%.
