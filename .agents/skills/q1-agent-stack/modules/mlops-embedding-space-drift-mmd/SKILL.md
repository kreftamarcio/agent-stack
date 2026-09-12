---
name: mlops-embedding-space-drift-mmd
description: "Medição de desvio de distribuição em espaços vetoriais densos de embeddings via Maximum Mean Discrepancy (MMD)."
domain: mlops
status: unverified
source_repo: sheenabrantleybfl8f-png/ski@1b359a22266ee4cbd73ae6c7d288d726b172d417:.agents/skills/q1-agent-stack/modules/mlops-embedding-space-drift-mmd/SKILL.md
license: MIT
---

# Mlops Embedding Space Drift Mmd

Detecta alterações semânticas globais no corpus de consultas ou documentos projetando os vetores no espaço de Hilbert de kernel reprodutor (RKHS).

## 1. Gatilhos de Ativação & Recusa
- **Quando Usar:** Monitoramento de drift semântico em sistemas de busca vetorial, RAG e clusters de representação.
- **Quando Recusar:** Dados univariados ou tabulares esparsos sem projeção densa contínua.

## 2. Contrato de Entrada e Saída (TypeScript / Zod)
```typescript
import { z } from "zod";

export const MlopsEmbeddingSpaceDriftMmdInputSchema = z.object({
  referenceEmbeddings: z.array(z.array(z.number())).min(20),
  productionEmbeddings: z.array(z.array(z.number())).min(20),
  rbfKernelGamma: z.number().positive().default(1.0)
}).strict();

export const MlopsEmbeddingSpaceDriftMmdOutputSchema = z.object({
  mmdScore: z.number().nonnegative(),
  driftDetected: z.boolean(),
  confidenceLevel: z.string()
}).strict();

export type TMlopsEmbeddingSpaceDriftMmdInput = z.infer<typeof MlopsEmbeddingSpaceDriftMmdInputSchema>;
export type TMlopsEmbeddingSpaceDriftMmdOutput = z.infer<typeof MlopsEmbeddingSpaceDriftMmdOutputSchema>;
```

## 3. Procedimento de Execução & Algoritmo
1. Aplica o kernel Gaussiano RBF sobre pares de vetores dentro da partição de referência.
2. Aplica o kernel sobre pares da partição de produção e sobre pares cruzados.
3. Computa a diferença entre as médias das distâncias no espaço de Hilbert.
4. Se o score MMD for estatisticamente superior à permutação nula, declara drift vetorial.

## 4. Guardrails & Invariantes de Segurança
Embeddings de teste devem possuir a mesma dimensionalidade e normalização unitária dos vetores de referência.
