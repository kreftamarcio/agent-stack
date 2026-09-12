---
name: anti-hallucination-zero-shot-fact-verification-cot
description: "Cadeia de raciocínio com portões de verificação intermediários independentes entre passos analíticos (Step-by-Step Verifier)."
domain: anti-hallucination
status: unverified
source_repo: sheenabrantleybfl8f-png/ski@f4f8be29b129502aecb8624940530915f04c380f:.agents/skills/q1-agent-stack/modules/anti-hallucination-zero-shot-fact-verification-cot/SKILL.md
license: MIT
---

# Anti Hallucination Zero Shot Fact Verification Cot

Subdivide o raciocínio em micropassos e submete cada inferência intermediária a um verificador autônomo antes do passo subsequente.

## 1. Gatilhos de Ativação & Recusa
- **Quando Usar:** Resolução de problemas matemáticos, diagnóstico técnico e dedução lógica multi-etapa.
- **Quando Recusar:** Geração de texto simples e conversação trivial.

## 2. Contrato de Entrada e Saída (TypeScript / Zod)
```typescript
import { z } from "zod";

export const AntiHallucinationZeroShotFactVerificationCotInputSchema = z.object({
  problemStatement: z.string(),
  reasoningTrace: z.array(z.string()).min(2)
}).strict();

export const AntiHallucinationZeroShotFactVerificationCotOutputSchema = z.object({
  allStepsValid: z.boolean(),
  firstInvalidStepIndex: z.number().int().nullable(),
  verificationTrace: z.array(z.object({
    stepIndex: z.number().int(),
    isValid: z.boolean(),
    critique: z.string()
  }))
}).strict();

export type TAntiHallucinationZeroShotFactVerificationCotInput = z.infer<typeof AntiHallucinationZeroShotFactVerificationCotInputSchema>;
export type TAntiHallucinationZeroShotFactVerificationCotOutput = z.infer<typeof AntiHallucinationZeroShotFactVerificationCotOutputSchema>;
```

## 3. Procedimento de Execução & Algoritmo
1. Analisa cada passo individualmente partindo das premissas e passos validados anteriores.
2. Avalia a conformidade dedutiva e factual do passo isolado.
3. Se um passo falhar, interrompe a execução e aponta o índice exato do erro.
4. Impede a propagação de erros de premissa em cascata.

## 4. Guardrails & Invariantes de Segurança
A cadeia de raciocínio é invalidada integralmente a partir do primeiro passo em que for detectada alucinação ou erro de cálculo.
