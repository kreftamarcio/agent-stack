---
name: mlops-model-lineage-artifact-provenance-dag
description: "Grafo acíclico dirigido (DAG) de proveniência conectando dados brutos, código de treino, hiperparâmetros, pesos e endpoint de serving."
domain: mlops
status: unverified
source_repo: sheenabrantleybfl8f-png/ski@1b359a22266ee4cbd73ae6c7d288d726b172d417:.agents/skills/q1-agent-stack/modules/mlops-model-lineage-artifact-provenance-dag/SKILL.md
license: MIT
---

# Mlops Model Lineage Artifact Provenance Dag

Rastreia a linhagem completa de cada modelo gerando metadados imutáveis que garantem reprodutibilidade exata de ponta a ponta.

## 1. Gatilhos de Ativação & Recusa
- **Quando Usar:** Governança corporativa, auditorias de conformidade EU AI Act e rastreabilidade forense.
- **Quando Recusar:** Experimentos descartáveis de prototipagem em notebooks locais sem intenção de deploy.

## 2. Contrato de Entrada e Saída (TypeScript / Zod)
```typescript
import { z } from "zod";

export const MlopsModelLineageArtifactProvenanceDagInputSchema = z.object({
  modelId: z.string(),
  gitCommitSha: z.string().regex(/^[0-9a-f]{40}$/),
  datasetSnapshotUri: z.string().url(),
  weightsSha256: z.string().regex(/^[0-9a-f]{64}$/)
}).strict();

export const MlopsModelLineageArtifactProvenanceDagOutputSchema = z.object({
  lineageDagJson: z.record(z.any()),
  isReproducible: z.boolean(),
  provenanceId: z.string().uuid()
}).strict();

export type TMlopsModelLineageArtifactProvenanceDagInput = z.infer<typeof MlopsModelLineageArtifactProvenanceDagInputSchema>;
export type TMlopsModelLineageArtifactProvenanceDagOutput = z.infer<typeof MlopsModelLineageArtifactProvenanceDagOutputSchema>;
```

## 3. Procedimento de Execução & Algoritmo
1. Captura o hash do commit do código de treinamento e o ambiente de runtime (dependências congeladas).
2. Vincula o hash SHA-256 do dataset imutável utilizado.
3. Grava as métricas de treino, hiperparâmetros e digest dos pesos finais.
4. Serializa o grafo de linhagem em formato aberto de proveniência.

## 4. Guardrails & Invariantes de Segurança
Modelos sem hash de dataset ou código vinculado não podem ser promovidos para produção.
