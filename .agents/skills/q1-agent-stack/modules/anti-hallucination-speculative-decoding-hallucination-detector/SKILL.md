---
name: anti-hallucination-speculative-decoding-hallucination-detector
description: "Detector de anomalias em passos de decodificação especulativa monitorando divergências semânticas entre draft e target model."
domain: anti-hallucination
status: unverified
source_repo: kreftamarcio/q1-agent-stack@f4f8be29b129502aecb8624940530915f04c380f:.agents/skills/q1-agent-stack/modules/anti-hallucination-speculative-decoding-hallucination-detector/SKILL.md
license: MIT
---

# Anti Hallucination Speculative Decoding Hallucination Detector

Examina tokens rejeitados pelo modelo target durante a decodificação especulativa para detectar divergências de grounding factual.

## 1. Gatilhos de Ativação & Recusa
- **Quando Usar:** Pipelines de inferência de alto desempenho com aceleração por modelo especulativo.
- **Quando Recusar:** Inferência padrão autorregressiva sem arquitetura especulativa draft-target.

## 2. Contrato de Entrada e Saída (TypeScript / Zod)
```typescript
import { z } from "zod";

export const AntiHallucinationSpeculativeDecodingHallucinationDetectorInputSchema = z.object({
  acceptedTokensCount: z.number().int().nonnegative(),
  rejectedTokensCount: z.number().int().nonnegative(),
  rejectionEntropy: z.number().nonnegative()
}).strict();

export const AntiHallucinationSpeculativeDecodingHallucinationDetectorOutputSchema = z.object({
  divergenceLevel: z.enum(["NORMAL", "ELEVATED", "CRITICAL"]),
  requiresVerification: z.boolean(),
  speculativeAgreementRatio: z.number().min(0).max(1)
}).strict();

export type TAntiHallucinationSpeculativeDecodingHallucinationDetectorInput = z.infer<typeof AntiHallucinationSpeculativeDecodingHallucinationDetectorInputSchema>;
export type TAntiHallucinationSpeculativeDecodingHallucinationDetectorOutput = z.infer<typeof AntiHallucinationSpeculativeDecodingHallucinationDetectorOutputSchema>;
```

## 3. Procedimento de Execução & Algoritmo
1. Computa a taxa de aceitação de tokens do modelo draft pelo modelo target.
2. Mede se os tokens rejeitados concentram-se em posições factualmente críticas.
3. Se a divergência for anormalmente alta em entidades, aciona sinal de alerta.
4. Dispara verificação determinística pós-geração.

## 4. Guardrails & Invariantes de Segurança
Quedas bruscas na taxa de aceitação especulativa em trechos de dados exigem fallback para inferência direta do target.
