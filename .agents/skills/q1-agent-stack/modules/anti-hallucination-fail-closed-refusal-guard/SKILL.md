---
name: anti-hallucination-fail-closed-refusal-guard
description: "Mecanismo fail-closed de recusa explícita e abstenção quando a evidência disponível é insuficiente ou ambígua."
domain: anti-hallucination
status: unverified
source_repo: sheenabrantleybfl8f-png/ski@f4f8be29b129502aecb8624940530915f04c380f:.agents/skills/q1-agent-stack/modules/anti-hallucination-fail-closed-refusal-guard/SKILL.md
license: MIT
---

# Anti Hallucination Fail Closed Refusal Guard

Impede que o modelo tente inventar respostas quando o espaço de evidência não contiver suporte estrito para a consulta.

## 1. Gatilhos de Ativação & Recusa
- **Quando Usar:** Sistemas de resposta a perguntas corporativas, financeiras ou regulatórias.
- **Quando Recusar:** Assistentes de brainstorming e ideação aberta.

## 2. Contrato de Entrada e Saída (TypeScript / Zod)
```typescript
import { z } from "zod";

export const AntiHallucinationFailClosedRefusalGuardInputSchema = z.object({
  userQuery: z.string(),
  retrievedContext: z.string(),
  minEvidenceCoverage: z.number().min(0).max(1).default(0.7)
}).strict();

export const AntiHallucinationFailClosedRefusalGuardOutputSchema = z.object({
  decision: z.enum(["PROCEED", "REFUSE_NO_EVIDENCE", "REFUSE_AMBIGUOUS"]),
  refusalMessage: z.string().nullable(),
  observedCoverage: z.number().min(0).max(1)
}).strict();

export type TAntiHallucinationFailClosedRefusalGuardInput = z.infer<typeof AntiHallucinationFailClosedRefusalGuardInputSchema>;
export type TAntiHallucinationFailClosedRefusalGuardOutput = z.infer<typeof AntiHallucinationFailClosedRefusalGuardOutputSchema>;
```

## 3. Procedimento de Execução & Algoritmo
1. Calcula a cobertura semântica entre os termos-chave da pergunta e o contexto recuperado.
2. Se a cobertura for menor que minEvidenceCoverage, aciona fail-closed.
3. Formata mensagem padronizada de abstenção sem inventar conjecturas.
4. Registra recusa estruturada nos logs de auditoria.

## 4. Guardrails & Invariantes de Segurança
É estritamente proibido especular quando a decisão for REFUSE; a resposta deve conter apenas o motivo da abstenção.
