---
name: rag-embedding-drift-monitor-drift-detector
description: "Monitoramento contínuo da distribuição de embeddings de produção alertando para desvios conceituais na base."
domain: rag
status: unverified
source_repo: sheenabrantleybfl8f-png/ski@c26ff92058c4914ea9596df541685357a924a98d:.agents/skills/q1-agent-stack/modules/rag-embedding-drift-monitor-drift-detector/SKILL.md
license: MIT
---

# Rag Embedding Drift Monitor Drift Detector

Compara a distribuição estatística (média vetorial, variância e dispersão de cosseno) dos embeddings de novas consultas contra a partição de referência.

## 1. Gatilhos de Ativação & Recusa
- **Quando Usar:** Governança MLOps de bases de conhecimento RAG em produção que recebem milhares de consultas diárias.
- **Quando Recusar:** Aplicações de uso pontual ou protótipos de desenvolvimento local.

## 2. Contrato de Entrada e Saída (TypeScript / Zod)
```typescript
import { z } from "zod";

export const RagEmbeddingDriftMonitorDriftDetectorInputSchema = z.object({
  baselineCentroid: z.array(z.number()).min(64),
  recentQueryEmbeddingsSample: z.array(z.array(z.number())).min(10),
  driftToleranceCosDist: z.number().min(0.01).max(0.2).default(0.08)
}).strict();

export const RagEmbeddingDriftMonitorDriftDetectorOutputSchema = z.object({
  hasEmbeddingDrift: z.boolean(),
  observedCentroidDistance: z.number().nonnegative(),
  recommendedAction: z.enum(["MAINTAIN", "RECLUSTER_INDEX", "EXPAND_KNOWLEDGE_BASE"])
}).strict();

export type TRagEmbeddingDriftMonitorDriftDetectorInput = z.infer<typeof RagEmbeddingDriftMonitorDriftDetectorInputSchema>;
export type TRagEmbeddingDriftMonitorDriftDetectorOutput = z.infer<typeof RagEmbeddingDriftMonitorDriftDetectorOutputSchema>;
```

## 3. Procedimento de Execução & Algoritmo
1. Calcula o centróide empírico da amostra recente de embeddings de consultas.
2. Computa a distância de cosseno entre o centróide recente e o centróide baseline de referência.
3. Se a distância superar a tolerância permitida, declara desvio na distribuição de consultas (embedding drift).
4. Emite recomendação automática para reindexação ou expansão dos documentos da base de conhecimento.

## 4. Guardrails & Invariantes de Segurança
O cálculo de deriva deve utilizar pelo menos 100 amostras em produção para evitar alertas falsos causados por outliers.
