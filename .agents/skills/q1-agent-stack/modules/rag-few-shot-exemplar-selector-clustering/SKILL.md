---
name: rag-few-shot-exemplar-selector-clustering
description: "Seleção representativa de exemplos de treinamento e prompts poucos-tiros via clusterização k-means."
domain: rag
status: unverified
source_repo: sheenabrantleybfl8f-png/ski@c26ff92058c4914ea9596df541685357a924a98d:.agents/skills/q1-agent-stack/modules/rag-few-shot-exemplar-selector-clustering/SKILL.md
license: MIT
---

# Rag Few Shot Exemplar Selector Clustering

Agrupa o banco histórico de interações bem-sucedidas em clusters semânticos selecionando o exemplo mais próximo do centroide correspondente à consulta atual.

## 1. Gatilhos de Ativação & Recusa
- **Quando Usar:** Injeção dinâmica de exemplos de few-shot em prompts de agentes para guiar geração de código no padrão do projeto.
- **Quando Recusar:** Prompts zero-shot onde nenhum exemplo passado está disponível na base.

## 2. Contrato de Entrada e Saída (TypeScript / Zod)
```typescript
import { z } from "zod";

export const RagFewShotExemplarSelectorClusteringInputSchema = z.object({
  targetQueryEmbedding: z.array(z.number()).min(64),
  exemplarsPoolSize: z.number().int().positive(),
  desiredExemplarsCount: z.number().int().min(1).max(5).default(2)
}).strict();

export const RagFewShotExemplarSelectorClusteringOutputSchema = z.object({
  selectedExemplarIds: z.array(z.string()).min(1),
  clusterCoverageScore: z.number().min(0).max(1),
  selectionMethod: z.literal("KMEANS_CENTROID_PROXIMITY")
}).strict();

export type TRagFewShotExemplarSelectorClusteringInput = z.infer<typeof RagFewShotExemplarSelectorClusteringInputSchema>;
export type TRagFewShotExemplarSelectorClusteringOutput = z.infer<typeof RagFewShotExemplarSelectorClusteringOutputSchema>;
```

## 3. Procedimento de Execução & Algoritmo
1. Recupera os centróides dos clusters semânticos do repositório de exemplos de poucos tiros.
2. Localiza o cluster mais representativo para o vetor da consulta do usuário.
3. Seleciona os exemplos que maximizam a diversidade e proximidade semântica dentro do cluster.
4. Formata os exemplos como pares ordenados de entrada e saída esperada no contexto do modelo.

## 4. Guardrails & Invariantes de Segurança
Exemplos desatualizados que violem os padrões arquiteturais vigentes devem ser expurgados do pool.
