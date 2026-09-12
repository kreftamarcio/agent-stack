---
name: anti-hallucination-implicit-assumption-extractor
description: "Extração e validação de premissas tácitas ou implícitas necessárias para que a conclusão do modelo seja verdadeira."
domain: anti-hallucination
status: unverified
source_repo: sheenabrantleybfl8f-png/ski@f4f8be29b129502aecb8624940530915f04c380f:.agents/skills/q1-agent-stack/modules/anti-hallucination-implicit-assumption-extractor/SKILL.md
license: MIT
---

# Anti Hallucination Implicit Assumption Extractor

Explicita hipóteses não declaradas que o modelo assumiu silenciosamente para chegar a uma determinada afirmação.

## 1. Gatilhos de Ativação & Recusa
- **Quando Usar:** Análise de estudos de viabilidade, pareceres de risco e decisões de engenharia estrutural.
- **Quando Recusar:** Respostas a perguntas diretas de cálculo simples ou buscas pontuais de fatos.

## 2. Contrato de Entrada e Saída (TypeScript / Zod)
```typescript
import { z } from "zod";

export const AntiHallucinationImplicitAssumptionExtractorInputSchema = z.object({
  conclusion: z.string(),
  statedPremises: z.array(z.string())
}).strict();

export const AntiHallucinationImplicitAssumptionExtractorOutputSchema = z.object({
  implicitAssumptions: z.array(z.string()),
  criticalAssumptionsCount: z.number().int().nonnegative(),
  requiresExternalValidation: z.boolean()
}).strict();

export type TAntiHallucinationImplicitAssumptionExtractorInput = z.infer<typeof AntiHallucinationImplicitAssumptionExtractorInputSchema>;
export type TAntiHallucinationImplicitAssumptionExtractorOutput = z.infer<typeof AntiHallucinationImplicitAssumptionExtractorOutputSchema>;
```

## 3. Procedimento de Execução & Algoritmo
1. Analisa as lacunas lógicas entre as premissas explicitadas e a conclusão emitida.
2. Deriva as proposições que necessariamente precisam ser verdadeiras para sustentar o salto dedutivo.
3. Lista as premissas implícitas destacando as de alto impacto.
4. Solicita validação dessas premissas antes de aceitar a conclusão.

## 4. Guardrails & Invariantes de Segurança
Conclusões que dependem de premissas tácitas não comprovadas são categorizadas como hipóteses condicionais, não fatos.
