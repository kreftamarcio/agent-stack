---
name: anti-hallucination-token-logprob-uncertainty-audit
description: "Auditoria de confiança factual em nível de token analisando as log-probabilidades mínimas e desvios de perplexidade."
domain: anti-hallucination
status: unverified
source_repo: kreftamarcio/q1-agent-stack@f4f8be29b129502aecb8624940530915f04c380f:.agents/skills/q1-agent-stack/modules/anti-hallucination-token-logprob-uncertainty-audit/SKILL.md
license: MIT
---

# Anti Hallucination Token Logprob Uncertainty Audit

Examina os logprobs dos tokens que representam entidades nomeadas, datas e números para identificar pontos de hesitação ou alucinação.

## 1. Gatilhos de Ativação & Recusa
- **Quando Usar:** Inspeção fina de respostas geradas onde logprobs de tokens individuais estão disponíveis na API.
- **Quando Recusar:** Modelos ou provedores que não expõem logprobs ou probabilidades de saída.

## 2. Contrato de Entrada e Saída (TypeScript / Zod)
```typescript
import { z } from "zod";

export const AntiHallucinationTokenLogprobUncertaintyAuditInputSchema = z.object({
  tokens: z.array(z.string()),
  logprobs: z.array(z.number().max(0)),
  minAllowedLogprob: z.number().default(-2.5)
}).strict();

export const AntiHallucinationTokenLogprobUncertaintyAuditOutputSchema = z.object({
  hasLowConfidenceTokens: z.boolean(),
  flaggedTokens: z.array(z.object({
    token: z.string(),
    logprob: z.number(),
    position: z.number().int()
  })),
  averageConfidence: z.number().min(0).max(1)
}).strict();

export type TAntiHallucinationTokenLogprobUncertaintyAuditInput = z.infer<typeof AntiHallucinationTokenLogprobUncertaintyAuditInputSchema>;
export type TAntiHallucinationTokenLogprobUncertaintyAuditOutput = z.infer<typeof AntiHallucinationTokenLogprobUncertaintyAuditOutputSchema>;
```

## 3. Procedimento de Execução & Algoritmo
1. Mapeia cada token com sua respectiva logprobabilidade.
2. Filtra tokens que carregam carga semântica alta (nomes, substantivos, números, operadores lógicos).
3. Sinaliza tokens cujas probabilidades caem abaixo de minAllowedLogprob.
4. Calcula média ponderada de confiança factual.

## 4. Guardrails & Invariantes de Segurança
Se tokens críticos de entidades nomeadas apresentarem logprobs anômalos, o trecho é marcado para revisão manual.
