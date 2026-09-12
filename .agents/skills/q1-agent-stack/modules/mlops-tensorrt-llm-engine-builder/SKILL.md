---
name: mlops-tensorrt-llm-engine-builder
description: "Compilação e otimização de pesos de LLMs em motores TensorRT-LLM acelerados com fusão de camadas e quantização FP8/INT8."
domain: mlops
status: unverified
source_repo: sheenabrantleybfl8f-png/ski@1b359a22266ee4cbd73ae6c7d288d726b172d417:.agents/skills/q1-agent-stack/modules/mlops-tensorrt-llm-engine-builder/SKILL.md
license: MIT
---

# Mlops Tensorrt Llm Engine Builder

Transforma checkpoints HuggingFace em binários otimizados de GPU com kernels customizados de atenção e GEMM.

## 1. Gatilhos de Ativação & Recusa
- **Quando Usar:** Maximização de throughput e minimização de latência em clusters de GPUs NVIDIA Hopper/Ada/Blackwell.
- **Quando Recusar:** Ambientes de desenvolvimento experimental com frequentes alterações de arquitetura de modelo.

## 2. Contrato de Entrada e Saída (TypeScript / Zod)
```typescript
import { z } from "zod";

export const MlopsTensorrtLlmEngineBuilderInputSchema = z.object({
  modelFormat: z.enum(["huggingface", "safetensors"]),
  precision: z.enum(["fp16", "bf16", "fp8", "int8", "int4"]),
  tensorParallelSize: z.number().int().positive().default(1)
}).strict();

export const MlopsTensorrtLlmEngineBuilderOutputSchema = z.object({
  engineArtifactPath: z.string(),
  buildSuccessful: z.boolean(),
  compilationLog: z.string()
}).strict();

export type TMlopsTensorrtLlmEngineBuilderInput = z.infer<typeof MlopsTensorrtLlmEngineBuilderInputSchema>;
export type TMlopsTensorrtLlmEngineBuilderOutput = z.infer<typeof MlopsTensorrtLlmEngineBuilderOutputSchema>;
```

## 3. Procedimento de Execução & Algoritmo
1. Converte os pesos do modelo para o formato intermediário de tensores estruturados.
2. Aplica calibração de escala e otimização de kernels GEMM específicos da GPU alvo.
3. Executa a compilação do motor TensorRT gerando o arquivo serializado.
4. Valida a integridade do motor com uma passagem de inferência de teste.

## 4. Guardrails & Invariantes de Segurança
A compilação deve ser refeita caso o modelo seja executado em família de GPU diferente daquela utilizada no build.
