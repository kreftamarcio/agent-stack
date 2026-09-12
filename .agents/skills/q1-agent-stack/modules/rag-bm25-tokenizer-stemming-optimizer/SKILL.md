---
name: rag-bm25-tokenizer-stemming-optimizer
description: "Otimizador de tokenização léxica com stemming Porter e remoção calibrada de stopwords técnicas para busca exata."
domain: rag
status: unverified
source_repo: sheenabrantleybfl8f-png/ski@c26ff92058c4914ea9596df541685357a924a98d:.agents/skills/q1-agent-stack/modules/rag-bm25-tokenizer-stemming-optimizer/SKILL.md
license: MIT
---

# Rag Bm25 Tokenizer Stemming Optimizer

Configura o analisador do BM25 com regras específicas para linguagens de programação e infraestrutura, preservando termos como 'in', 'as' e 'null' em contextos técnicos.

## 1. Gatilhos de Ativação & Recusa
- **Quando Usar:** Bases de conhecimento de engenharia de software onde stopwords comuns da língua inglesa são palavras-chave reservadas.
- **Quando Recusar:** Processamento de literatura geral ou artigos de opinião não técnicos.

## 2. Contrato de Entrada e Saída (TypeScript / Zod)
```typescript
import { z } from "zod";

export const RagBm25TokenizerStemmingOptimizerInputSchema = z.object({
  rawInputQuery: z.string(),
  preserveTechnicalKeywords: z.array(z.string()).default(["null", "void", "true", "false", "const", "as"]),
  applyPorterStemming: z.boolean().default(true)
}).strict();

export const RagBm25TokenizerStemmingOptimizerOutputSchema = z.object({
  tokenizedTerms: z.array(z.string()).min(1),
  preservedTechnicalKeywordsCount: z.number().int().nonnegative(),
  bm25TokensReady: z.literal(true)
}).strict();

export type TRagBm25TokenizerStemmingOptimizerInput = z.infer<typeof RagBm25TokenizerStemmingOptimizerInputSchema>;
export type TRagBm25TokenizerStemmingOptimizerOutput = z.infer<typeof RagBm25TokenizerStemmingOptimizerOutputSchema>;
```

## 3. Procedimento de Execução & Algoritmo
1. Tokeniza o texto bruto dividindo por pontuações e limites de palavras.
2. Filtra palavras comuns de preenchimento linguístico, protegendo explicitamente as palavras-chave da lista técnica.
3. Aplica o algoritmo de stemming de Porter nas palavras comuns para colapsar variações de sufixos.
4. Retorna a lista refinada de termos léxicos calibrados para o cálculo de escore BM25.

## 4. Guardrails & Invariantes de Segurança
Nunca remover palavras reservadas de programação da lista de termos sob pretexto de serem stopwords.
