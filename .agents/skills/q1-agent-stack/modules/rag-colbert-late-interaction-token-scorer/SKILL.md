---
name: rag-colbert-late-interaction-token-scorer
description: "Recuperação tardia de interação token a token (ColBERT) computando similaridade MaxSim para alta fidelidade conceitual."
domain: rag
status: unverified
source_repo: kreftamarcio/q1-agent-stack@c26ff92058c4914ea9596df541685357a924a98d:.agents/skills/q1-agent-stack/modules/rag-colbert-late-interaction-token-scorer/SKILL.md
license: MIT
---

# Rag Colbert Late Interaction Token Scorer

Preserva os embeddings de cada token individual da consulta e dos documentos, computando a soma dos máximos produtos escalares entre tokens para contornar perdas de pooling denso.

## 1. Gatilhos de Ativação & Recusa
- **Quando Usar:** Consultas complexas que envolvem relações sintáticas finas e múltiplos modificadores semânticos interdependentes.
- **Quando Recusar:** Sistemas embarcados ou com restrição severa de espaço em disco para armazenamento de índices vetoriais.

## 2. Contrato de Entrada e Saída (TypeScript / Zod)
```typescript
import { z } from "zod";

export const RagColbertLateInteractionTokenScorerInputSchema = z.object({
  queryTokensEmbedding: z.array(z.array(z.number())),
  candidateDocumentEmbeddings: z.array(z.object({
    docId: z.string(),
    tokenEmbeddings: z.array(z.array(z.number()))
  })).min(1)
}).strict();

export const RagColbertLateInteractionTokenScorerOutputSchema = z.object({
  rankedDocuments: z.array(z.object({
    docId: z.string(),
    maxSimScore: z.number(),
    alignmentMatrix: z.array(z.number())
  })),
  scoringCompleted: z.literal(true)
}).strict();

export type TRagColbertLateInteractionTokenScorerInput = z.infer<typeof RagColbertLateInteractionTokenScorerInputSchema>;
export type TRagColbertLateInteractionTokenScorerOutput = z.infer<typeof RagColbertLateInteractionTokenScorerOutputSchema>;
```

## 3. Procedimento de Execução & Algoritmo
1. Recebe a matriz de embeddings dos tokens da consulta e dos documentos candidatos.
2. Para cada token da consulta, calcula o produto escalar máximo em relação a todos os tokens do documento (MaxSim).
3. Soma os escores máximos individuais obtendo a pontuação consolidada do documento.
4. Classifica os documentos em ordem decrescente de pontuação de interação tardia.

## 4. Guardrails & Invariantes de Segurança
A matriz de alinhamento não deve ser calculada sobre tokens de preenchimento (padding) sob pena de distorção de escore.
