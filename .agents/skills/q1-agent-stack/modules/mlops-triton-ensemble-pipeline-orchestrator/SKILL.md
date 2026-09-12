---
name: mlops-triton-ensemble-pipeline-orchestrator
description: "Orquestração de pipelines em ensemble no Triton Inference Server com pré-processamento, modelo central e pós-processamento com passagem de tensores in-memory."
domain: mlops
status: unverified
source_repo: sheenabrantleybfl8f-png/ski@1b359a22266ee4cbd73ae6c7d288d726b172d417:.agents/skills/q1-agent-stack/modules/mlops-triton-ensemble-pipeline-orchestrator/SKILL.md
license: MIT
---

# Mlops Triton Ensemble Pipeline Orchestrator

Conecta múltiplos nós de processamento sem cópias desnecessárias de dados entre host e device utilizando CUDA Shared Memory.

## 1. Gatilhos de Ativação & Recusa
- **Quando Usar:** Pipelines complexos de visão computacional, áudio e NLP que exigem processamento multi-modelo com latência ultra-baixa.
- **Quando Recusar:** Modelos isolados que aceitam payloads brutos sem transformação intermediária.

## 2. Contrato de Entrada e Saída (TypeScript / Zod)
```typescript
import { z } from "zod";

export const MlopsTritonEnsemblePipelineOrchestratorInputSchema = z.object({
  pipelineName: z.string(),
  stepModels: z.array(z.string()).min(2),
  useCudaSharedMemory: z.boolean().default(true)
}).strict();

export const MlopsTritonEnsemblePipelineOrchestratorOutputSchema = z.object({
  configPbtxt: z.string(),
  pipelineValidated: z.boolean(),
  estimatedLatencyMs: z.number().positive()
}).strict();

export type TMlopsTritonEnsemblePipelineOrchestratorInput = z.infer<typeof MlopsTritonEnsemblePipelineOrchestratorInputSchema>;
export type TMlopsTritonEnsemblePipelineOrchestratorOutput = z.infer<typeof MlopsTritonEnsemblePipelineOrchestratorOutputSchema>;
```

## 3. Procedimento de Execução & Algoritmo
1. Mapeia as conexões de tensores entre a saída de cada etapa e a entrada da subsequente.
2. Aloca buffers em memória compartilhada CUDA eliminando tráfego IPC e serialização JSON.
3. Gera o arquivo de configuração config.pbtxt do ensemble do Triton.
4. Testa o ciclo completo de ponta a ponta.

## 4. Guardrails & Invariantes de Segurança
Modelos subsequentes devem ter tipos e formatos de dimensões de tensores perfeitamente compatíveis no contrato de interface.
