---
name: context-semantic-deduplication-cross-chunk
description: "Desduplicação semântica inter-chunks via representações vetoriais densas eliminando redundância em janelas estendidas."
domain: context
status: unverified
source_repo: sheenabrantleybfl8f-png/ski@ce3c5c2a386bafedd05ab1500a5a18ed8aed3a18:.agents/skills/q1-agent-stack/modules/context-semantic-deduplication-cross-chunk/SKILL.md
license: MIT
---

# Context Semantic Deduplication Cross Chunk

Calcula a similaridade de cosseno entre parágrafos e trechos recuperados de múltiplos documentos, descartando informações repetidas que desperdiçam contexto.

## 1. Gatilhos de Ativação & Recusa
- **Quando Usar:** Pipelines RAG multi-documento com sobreposição de trechos informativos ou respostas redundantes de web search.
- **Quando Recusar:** Validação de consenso em que a repetição de menções serve como evidência probatória independente.

## 2. Contrato de Entrada e Saída (TypeScript / Zod)
```typescript
import { z } from "zod";

export const ContextSemanticDeduplicationCrossChunkInputSchema = z.object({
  chunks: z.array(z.string()).min(2),
  cosineSimilarityThreshold: z.number().min(0.7).max(0.98).default(0.88)
}).strict();

export const ContextSemanticDeduplicationCrossChunkOutputSchema = z.object({
  deduplicatedChunks: z.array(z.string()),
  duplicatePairsCount: z.number().int().nonnegative(),
  totalTokensEliminated: z.number().int().nonnegative()
}).strict();

export type TContextSemanticDeduplicationCrossChunkInput = z.infer<typeof ContextSemanticDeduplicationCrossChunkInputSchema>;
export type TContextSemanticDeduplicationCrossChunkOutput = z.infer<typeof ContextSemanticDeduplicationCrossChunkOutputSchema>;
```

## 3. Procedimento de Execução & Algoritmo
1. Computa embeddings semânticos para cada chunk de contexto recuperado.
2. Constrói matriz de similaridade de cosseno par a par entre os chunks.
3. Se dois chunks apresentarem similaridade > threshold, preserva o chunk mais rico em detalhes e descarta o redundante.
4. Retorna a lista final de chunks desduplicados garantindo cobertura única de informação.

## 4. Guardrails & Invariantes de Segurança
Não descartar chunks se eles contiverem dados numéricos, datas ou valores de chave primária discordantes.
