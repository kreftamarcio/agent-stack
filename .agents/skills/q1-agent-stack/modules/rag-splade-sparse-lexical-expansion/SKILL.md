---
name: rag-splade-sparse-lexical-expansion
description: "Expansão léxica neural esparsa (SPLADE) gerando pesos de termos não presentes explicitamente na consulta."
domain: rag
status: unverified
source_repo: sheenabrantleybfl8f-png/ski@c26ff92058c4914ea9596df541685357a924a98d:.agents/skills/q1-agent-stack/modules/rag-splade-sparse-lexical-expansion/SKILL.md
license: MIT
---

# Rag Splade Sparse Lexical Expansion

Utiliza um modelo BERT mascarado para prever termos correlatos e sinônimos no vocabulário atribuindo pesos de relevância na representação esparsa da consulta.

## 1. Gatilhos de Ativação & Recusa
- **Quando Usar:** Busca híbrida de alta precisão léxica sem os gargalos de memória de índices vetoriais densos contínuos.
- **Quando Recusar:** Sistemas simples onde BM25 puro já atinge 100% da precisão necessária.

## 2. Contrato de Entrada e Saída (TypeScript / Zod)
```typescript
import { z } from "zod";

export const RagSpladeSparseLexicalExpansionInputSchema = z.object({
  inputText: z.string(),
  maxNonZeroTerms: z.number().int().positive().default(128)
}).strict();

export const RagSpladeSparseLexicalExpansionOutputSchema = z.object({
  sparseTermWeights: z.record(z.number().positive()),
  expandedVocabularyCount: z.number().int().positive(),
  sparsityRatio: z.number().min(0).max(1)
}).strict();

export type TRagSpladeSparseLexicalExpansionInput = z.infer<typeof RagSpladeSparseLexicalExpansionInputSchema>;
export type TRagSpladeSparseLexicalExpansionOutput = z.infer<typeof RagSpladeSparseLexicalExpansionOutputSchema>;
```

## 3. Procedimento de Execução & Algoritmo
1. Passa a consulta pelo modelo SPLADE com função de ativação log(1 + ReLU(W)).
2. Projeta as ativações sobre o vocabulário completo do tokenizador.
3. Seleciona os termos com maior peso de ativação neural incluindo sinônimos implícitos.
4. Retorna a representação esparsa indexável em índices invertidos tradicionais (Lucene/Elastic/Qdrant).

## 4. Guardrails & Invariantes de Segurança
Garantir a esparsidade do vetor truncando termos com pesos insignificantes (< 0.05) para manter alta performance.
