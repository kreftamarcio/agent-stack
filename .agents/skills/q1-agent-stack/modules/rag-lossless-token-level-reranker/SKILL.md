---
name: rag-lossless-token-level-reranker
description: "Re-ranqueamento exato em nível de tokens utilizando matriz de alinhamento com penalização de termos fora do vocabulário."
domain: rag
status: unverified
source_repo: kreftamarcio/q1-agent-stack@c26ff92058c4914ea9596df541685357a924a98d:.agents/skills/q1-agent-stack/modules/rag-lossless-token-level-reranker/SKILL.md
license: MIT
---

# Rag Lossless Token Level Reranker

Compara os identificadores de tokens da consulta contra os tokens de cada passagem atribuindo pesos extras para termos raros de alta especificidade técnica.

## 1. Gatilhos de Ativação & Recusa
- **Quando Usar:** Busca em documentações de APIs com nomes exatos de métodos e bibliotecas onde variações de uma letra alteram o sentido.
- **Quando Recusar:** Bases de dados em linguagem natural informal com gírias e muitas variações morfológicas.

## 2. Contrato de Entrada e Saída (TypeScript / Zod)
```typescript
import { z } from "zod";

export const RagLosslessTokenLevelRerankerInputSchema = z.object({
  queryTokenIds: z.array(z.number().int().nonnegative()),
  candidatePassagesTokenIds: z.array(z.array(z.number().int().nonnegative())),
  rareTokenWeightMultiplier: z.number().min(1).max(5).default(2.5)
}).strict();

export const RagLosslessTokenLevelRerankerOutputSchema = z.object({
  rankedPassageIndices: z.array(z.number().int().nonnegative()),
  tokenOverlapScores: z.array(z.number().nonnegative()),
  exactTermMatchGuaranteed: z.boolean()
}).strict();

export type TRagLosslessTokenLevelRerankerInput = z.infer<typeof RagLosslessTokenLevelRerankerInputSchema>;
export type TRagLosslessTokenLevelRerankerOutput = z.infer<typeof RagLosslessTokenLevelRerankerOutputSchema>;
```

## 3. Procedimento de Execução & Algoritmo
1. Identifica a frequência inversa de documentos (IDF) de cada token presente na consulta.
2. Computa a matriz de sobreposição de tokens para cada passagem candidata.
3. Bonifica passagens que contenham a sequência exata de tokens de palavras técnicas raras.
4. Retorna os índices das passagens ranqueadas priorizando fidelidade léxica estrita.

## 4. Guardrails & Invariantes de Segurança
Termos técnicos compostos como identificadores de erro não podem sofrer lematização agressiva.
