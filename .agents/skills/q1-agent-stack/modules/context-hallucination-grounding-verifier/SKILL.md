---
name: context-hallucination-grounding-verifier
description: "Cruzamento e verificação de citações atômicas de claims contra documentos ancorados no contexto primário."
domain: context
status: unverified
source_repo: sheenabrantleybfl8f-png/ski@ce3c5c2a386bafedd05ab1500a5a18ed8aed3a18:.agents/skills/q1-agent-stack/modules/context-hallucination-grounding-verifier/SKILL.md
license: MIT
---

# Context Hallucination Grounding Verifier

Extrai afirmações factuais do texto gerado e verifica se cada uma delas possui suporte textual direto e não ambíguo nas passagens de contexto originais.

## 1. Gatilhos de Ativação & Recusa
- **Quando Usar:** Geração de relatórios médicos, sumários jurídicos, auditorias de código e briefings de alta responsabilidade.
- **Quando Recusar:** Geração de conteúdo puramente criativo, ficcional ou poético.

## 2. Contrato de Entrada e Saída (TypeScript / Zod)
```typescript
import { z } from "zod";

export const ContextHallucinationGroundingVerifierInputSchema = z.object({
  generatedResponse: z.string(),
  sourceGroundingDocuments: z.array(z.string()).min(1),
  strictByteOffsetVerification: z.boolean().default(true)
}).strict();

export const ContextHallucinationGroundingVerifierOutputSchema = z.object({
  groundingScore: z.number().min(0).max(1),
  unsupportedClaims: z.array(z.string()),
  supportedClaimsCount: z.number().int().nonnegative(),
  verificationPassed: z.boolean()
}).strict();

export type TContextHallucinationGroundingVerifierInput = z.infer<typeof ContextHallucinationGroundingVerifierInputSchema>;
export type TContextHallucinationGroundingVerifierOutput = z.infer<typeof ContextHallucinationGroundingVerifierOutputSchema>;
```

## 3. Procedimento de Execução & Algoritmo
1. Decompõe a resposta do modelo em preposições atômicas independentes.
2. Para cada afirmação, executa busca exata ou inferência de linguagem natural (NLI) nas passagens fonte.
3. Verifica se a evidência apoia, contradiz ou é neutra em relação à claim extraída.
4. Rejeita o texto se qualquer afirmação essencial não for comprovada pelos documentos fornecidos.

## 4. Guardrails & Invariantes de Segurança
Se qualquer claim contradizer a fonte primária de contexto, o texto deve ser descartado e regenerado.
