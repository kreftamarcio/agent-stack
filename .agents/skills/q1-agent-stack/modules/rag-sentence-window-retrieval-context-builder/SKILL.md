---
name: rag-sentence-window-retrieval-context-builder
description: "Recuperação centrada em sentenças com expansão contextual dinâmica das N sentenças adjacentes."
domain: rag
status: unverified
source_repo: sheenabrantleybfl8f-png/ski@c26ff92058c4914ea9596df541685357a924a98d:.agents/skills/q1-agent-stack/modules/rag-sentence-window-retrieval-context-builder/SKILL.md
license: MIT
---

# Rag Sentence Window Retrieval Context Builder

Indexa e busca sentenças individuais de alta especificidade semântica, mas expande dinamicamente a janela injetando as N sentenças anteriores e posteriores.

## 1. Gatilhos de Ativação & Recusa
- **Quando Usar:** Bases de conhecimento densas onde parágrafos inteiros diluem a pontuação do embedding mas o contexto circundante é vital.
- **Quando Recusar:** Documentos estruturados em JSON ou XML onde sentenças naturais não existem.

## 2. Contrato de Entrada e Saída (TypeScript / Zod)
```typescript
import { z } from "zod";

export const RagSentenceWindowRetrievalContextBuilderInputSchema = z.object({
  matchedSentenceIndex: z.number().int().nonnegative(),
  windowRadiusSentences: z.number().int().min(1).max(5).default(2),
  documentSentencesArray: z.array(z.string()).min(1)
}).strict();

export const RagSentenceWindowRetrievalContextBuilderOutputSchema = z.object({
  expandedWindowText: z.string(),
  startSentenceIndex: z.number().int().nonnegative(),
  endSentenceIndex: z.number().int().nonnegative(),
  contextCoherenceValidated: z.literal(true)
}).strict();

export type TRagSentenceWindowRetrievalContextBuilderInput = z.infer<typeof RagSentenceWindowRetrievalContextBuilderInputSchema>;
export type TRagSentenceWindowRetrievalContextBuilderOutput = z.infer<typeof RagSentenceWindowRetrievalContextBuilderOutputSchema>;
```

## 3. Procedimento de Execução & Algoritmo
1. Identifica a sentença individual que obteve o maior escore de similaridade vetorial.
2. Calcula os limites de expansão: start = max(0, index - radius) e end = min(total, index + radius + 1).
3. Extrai a sequência contígua de sentenças compondo a janela contextual abrangente.
4. Reconstitui o parágrafo expandido garantindo que o agente receba o contexto completo do fato.

## 4. Guardrails & Invariantes de Segurança
A janela de expansão nunca deve ultrapassar as fronteiras de seções delimitadas por cabeçalhos markdown.
