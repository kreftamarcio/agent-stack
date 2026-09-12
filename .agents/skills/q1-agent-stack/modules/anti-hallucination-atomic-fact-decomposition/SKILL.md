---
name: anti-hallucination-atomic-fact-decomposition
description: "Decomposição determinística de claims complexos em proposições atômicas univalentes auditáveis individualmente contra fontes primárias."
domain: anti-hallucination
status: unverified
source_repo: kreftamarcio/q1-agent-stack@f4f8be29b129502aecb8624940530915f04c380f:.agents/skills/q1-agent-stack/modules/anti-hallucination-atomic-fact-decomposition/SKILL.md
license: MIT
---

# Anti Hallucination Atomic Fact Decomposition

Quebra sentenças compostas em proposições elementares que afirmam exatamente um fato verificável independente.

## 1. Gatilhos de Ativação & Recusa
- **Quando Usar:** Pré-processamento de respostas geradas por LLMs antes da verificação factual e citação.
- **Quando Recusar:** Sentenças puramente estilísticas, metafóricas ou opinativas que não declaram fatos objetivos.

## 2. Contrato de Entrada e Saída (TypeScript / Zod)
```typescript
import { z } from "zod";

export const AntiHallucinationAtomicFactDecompositionInputSchema = z.object({
  text: z.string().min(10),
  contextId: z.string().uuid()
}).strict();

export const AntiHallucinationAtomicFactDecompositionOutputSchema = z.object({
  atomicClaims: z.array(z.object({
    claimId: z.string(),
    proposition: z.string(),
    entities: z.array(z.string()),
    isVerifiable: z.boolean()
  })),
  totalPropositions: z.number().int().nonnegative()
}).strict();

export type TAntiHallucinationAtomicFactDecompositionInput = z.infer<typeof AntiHallucinationAtomicFactDecompositionInputSchema>;
export type TAntiHallucinationAtomicFactDecompositionOutput = z.infer<typeof AntiHallucinationAtomicFactDecompositionOutputSchema>;
```

## 3. Procedimento de Execução & Algoritmo
1. Analisa sintaxe e segmenta orações coordenadas e subordinadas.
2. Converte pronomes em entidades explícitas resolvidas pelo contexto.
3. Isola cada predicado e sujeito em uma proposição atômica declarativa.
4. Classifica se a proposição possui natureza factual verificável.

## 4. Guardrails & Invariantes de Segurança
Proposições atômicas devem ser autocontidas e compreensíveis sem depender de contexto implícito externo.
