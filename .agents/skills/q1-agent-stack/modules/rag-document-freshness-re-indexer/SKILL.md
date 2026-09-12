---
name: rag-document-freshness-re-indexer
description: "Gatilho automatizado de reindexação e invalidação de cache quando um documento sofre alteração."
domain: rag
status: unverified
source_repo: kreftamarcio/q1-agent-stack@c26ff92058c4914ea9596df541685357a924a98d:.agents/skills/q1-agent-stack/modules/rag-document-freshness-re-indexer/SKILL.md
license: MIT
---

# Rag Document Freshness Re Indexer

Monitora eventos de webhook e filesystem atualizando os embeddings no banco vetorial imediatamente após qualquer commit ou edição de arquivo fonte.

## 1. Gatilhos de Ativação & Recusa
- **Quando Usar:** Bases de conhecimento de documentação viva sincronizadas continuamente com repositórios GitHub/GitLab.
- **Quando Recusar:** Bases de dados de arquivo histórico imutável com documentos fixos em repouso.

## 2. Contrato de Entrada e Saída (TypeScript / Zod)
```typescript
import { z } from "zod";

export const RagDocumentFreshnessReIndexerInputSchema = z.object({
  fileChangePath: z.string(),
  changeType: z.enum(["CREATED", "MODIFIED", "DELETED"]),
  commitSha: z.string().regex(/^[0-9a-f]{40}$/)
}).strict();

export const RagDocumentFreshnessReIndexerOutputSchema = z.object({
  isIndexSynchronized: z.boolean(),
  staleChunksEvictedCount: z.number().int().nonnegative(),
  newChunksEmbeddedCount: z.number().int().nonnegative(),
  synchronizationTimestampIso: z.string().datetime()
}).strict();

export type TRagDocumentFreshnessReIndexerInput = z.infer<typeof RagDocumentFreshnessReIndexerInputSchema>;
export type TRagDocumentFreshnessReIndexerOutput = z.infer<typeof RagDocumentFreshnessReIndexerOutputSchema>;
```

## 3. Procedimento de Execução & Algoritmo
1. Recebe o evento de alteração do arquivo no repositório git.
2. Localiza todos os chunks indexados no banco vetorial que contêm o caminho do arquivo afetado.
3. Em caso de MODIFIED ou DELETED, expurga os chunks obsoletos e seus registros associados.
4. Em caso de CREATED ou MODIFIED, executa o pipeline de chunking e embedding gravando os novos dados.

## 4. Guardrails & Invariantes de Segurança
A reindexação deve ser atômica por arquivo para evitar leituras de estados intermediários corrompidos durante a atualização.
