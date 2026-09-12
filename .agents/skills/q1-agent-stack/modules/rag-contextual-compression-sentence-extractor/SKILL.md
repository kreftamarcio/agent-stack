---
name: rag-contextual-compression-sentence-extractor
description: "Compressão contextual pós-recuperação extraindo apenas sentenças relevantes à pergunta do usuário."
domain: rag
status: unverified
source_repo: kreftamarcio/q1-agent-stack@c26ff92058c4914ea9596df541685357a924a98d:.agents/skills/q1-agent-stack/modules/rag-contextual-compression-sentence-extractor/SKILL.md
license: MIT
---

# Rag Contextual Compression Sentence Extractor

Processa passagens brutas recuperadas de 1000 tokens reduzindo para 150 tokens através da remoção de sentenças que não respondem à query.

## 1. Gatilhos de Ativação & Recusa
- **Quando Usar:** Otimização de custos de tokens e prevenção de distração do modelo em pipelines com muitas passagens recuperadas.
- **Quando Recusar:** Documentos legais ou normativos em que a integridade literal de parágrafos completos é exigida por auditoria.

## 2. Contrato de Entrada e Saída (TypeScript / Zod)
```typescript
import { z } from "zod";

export const RagContextualCompressionSentenceExtractorInputSchema = z.object({
  query: z.string(),
  rawPassageText: z.string(),
  minSentenceRelevance: z.number().min(0).max(1).default(0.65)
}).strict();

export const RagContextualCompressionSentenceExtractorOutputSchema = z.object({
  compressedPassageText: z.string(),
  sentencesExtractedCount: z.number().int().nonnegative(),
  tokensEliminatedCount: z.number().int().nonnegative(),
  compressionRatioPercent: z.number().min(0).max(100)
}).strict();

export type TRagContextualCompressionSentenceExtractorInput = z.infer<typeof RagContextualCompressionSentenceExtractorInputSchema>;
export type TRagContextualCompressionSentenceExtractorOutput = z.infer<typeof RagContextualCompressionSentenceExtractorOutputSchema>;
```

## 3. Procedimento de Execução & Algoritmo
1. Segmenta o texto da passagem em sentenças individuais delimitadas.
2. Computa a relevância de cada sentença em relação à pergunta do usuário via modelo leve de NLI ou escore vetorial.
3. Descarta sentenças introdutórias, saudações ou dados periféricos irrelevantes.
4. Reconstitui o texto compacto concatenando apenas as sentenças essenciais validadas.

## 4. Guardrails & Invariantes de Segurança
Proibido alterar a ordem cronológica relativa das sentenças extraídas durante a recombinação do texto.
