---
name: anti-hallucination-cross-model-consensus-adjudicator
description: "Arbitragem e julgamento cruzado de divergências factuais utilizando consenso comitê de modelos heterogêneos."
domain: anti-hallucination
status: unverified
source_repo: kreftamarcio/q1-agent-stack@f4f8be29b129502aecb8624940530915f04c380f:.agents/skills/q1-agent-stack/modules/anti-hallucination-cross-model-consensus-adjudicator/SKILL.md
license: MIT
---

# Anti Hallucination Cross Model Consensus Adjudicator

Submete o mesmo conjunto de evidências e questão a N modelos de diferentes famílias e consolida a interseção factual invariante.

## 1. Gatilhos de Ativação & Recusa
- **Quando Usar:** Tomada de decisão crítica automatizada onde um único modelo pode ter alucinações correlacionadas.
- **Quando Recusar:** Aplicações com orçamento computacional restrito a inferência única.

## 2. Contrato de Entrada e Saída (TypeScript / Zod)
```typescript
import { z } from "zod";

export const AntiHallucinationCrossModelConsensusAdjudicatorInputSchema = z.object({
  query: z.string(),
  modelResponses: z.array(z.object({
    modelId: z.string(),
    response: z.string()
  })).min(3)
}).strict();

export const AntiHallucinationCrossModelConsensusAdjudicatorOutputSchema = z.object({
  consensusVerdict: z.string(),
  agreementPercentage: z.number().min(0).max(100),
  divergentPoints: z.array(z.string()),
  hasConsensus: z.boolean()
}).strict();

export type TAntiHallucinationCrossModelConsensusAdjudicatorInput = z.infer<typeof AntiHallucinationCrossModelConsensusAdjudicatorInputSchema>;
export type TAntiHallucinationCrossModelConsensusAdjudicatorOutput = z.infer<typeof AntiHallucinationCrossModelConsensusAdjudicatorOutputSchema>;
```

## 3. Procedimento de Execução & Algoritmo
1. Decompõe as respostas de todos os modelos em proposições atômicas comuns.
2. Cria matriz de concordância booleana para cada proposição.
3. Aceita proposições que alcançam quorum qualificado (>= 66%).
4. Descarta afirmações unilaterais minoritárias sem respaldo compartilhado.

## 4. Guardrails & Invariantes de Segurança
Se a taxa de concordância for inferior a 66%, o comitê emite veredito de não-consenso e aciona fallback humano.
