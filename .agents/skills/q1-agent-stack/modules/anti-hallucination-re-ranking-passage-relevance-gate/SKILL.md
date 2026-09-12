---
name: anti-hallucination-re-ranking-passage-relevance-gate
description: "Portão de relevância e descarte de ruído antes da geração que elimina passagens fracamente correlacionadas no RAG."
domain: anti-hallucination
status: unverified
source_repo: sheenabrantleybfl8f-png/ski@f4f8be29b129502aecb8624940530915f04c380f:.agents/skills/q1-agent-stack/modules/anti-hallucination-re-ranking-passage-relevance-gate/SKILL.md
license: MIT
---

# Anti Hallucination Re Ranking Passage Relevance Gate

Aplica re-ranqueamento por cross-encoder nas passagens recuperadas e descarta sumariamente trechos com score abaixo do corte.

## 1. Gatilhos de Ativação & Recusa
- **Quando Usar:** Pipelines de RAG onde o retrieval denso retorna trechos periféricos ou distratores.
- **Quando Recusar:** Casos onde o corpus inteiro já foi pré-selecionado por especialistas humanos.

## 2. Contrato de Entrada e Saída (TypeScript / Zod)
```typescript
import { z } from "zod";

export const AntiHallucinationReRankingPassageRelevanceGateInputSchema = z.object({
  query: z.string(),
  retrievedPassages: z.array(z.object({
    passageId: z.string(),
    text: z.string()
  })),
  relevanceCutoff: z.number().min(0).max(1).default(0.65)
}).strict();

export const AntiHallucinationReRankingPassageRelevanceGateOutputSchema = z.object({
  admittedPassages: z.array(z.object({
    passageId: z.string(),
    relevanceScore: z.number()
  })),
  discardedCount: z.number().int().nonnegative(),
  hasSufficientContext: z.boolean()
}).strict();

export type TAntiHallucinationReRankingPassageRelevanceGateInput = z.infer<typeof AntiHallucinationReRankingPassageRelevanceGateInputSchema>;
export type TAntiHallucinationReRankingPassageRelevanceGateOutput = z.infer<typeof AntiHallucinationReRankingPassageRelevanceGateOutputSchema>;
```

## 3. Procedimento de Execução & Algoritmo
1. Submete o par pergunta-passagem a cross-encoder de alta precisão.
2. Computa score de relevância semântica estrita para cada passagem.
3. Descarta todas as passagens cujo score seja menor que relevanceCutoff.
4. Se nenhuma passagem for admitida, dispara alerta de ausência de contexto.

## 4. Guardrails & Invariantes de Segurança
Passagens que não atingem a nota de corte são barradas para evitar que ruído secundário induza o LLM ao erro.
