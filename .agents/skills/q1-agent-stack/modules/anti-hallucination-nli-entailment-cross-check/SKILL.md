---
name: anti-hallucination-nli-entailment-cross-check
description: "Verificação de inferência em linguagem natural (NLI) classificando a relação lógica entre premissa de fonte e hipótese gerada."
domain: anti-hallucination
status: unverified
source_repo: sheenabrantleybfl8f-png/ski@f4f8be29b129502aecb8624940530915f04c380f:.agents/skills/q1-agent-stack/modules/anti-hallucination-nli-entailment-cross-check/SKILL.md
license: MIT
---

# Anti Hallucination Nli Entailment Cross Check

Classificador de implicação lógica determinando se a hipótese é implicada (entailment), neutra ou contraditória com as fontes.

## 1. Gatilhos de Ativação & Recusa
- **Quando Usar:** Validação rigorosa de respostas de RAG contra trechos recuperados de documentos oficiais.
- **Quando Recusar:** Geração livre de ficção criativa onde o conteúdo não tem obrigação de derivar das fontes.

## 2. Contrato de Entrada e Saída (TypeScript / Zod)
```typescript
import { z } from "zod";

export const AntiHallucinationNliEntailmentCrossCheckInputSchema = z.object({
  premise: z.string().min(20),
  hypothesis: z.string().min(5)
}).strict();

export const AntiHallucinationNliEntailmentCrossCheckOutputSchema = z.object({
  relation: z.enum(["ENTAILMENT", "NEUTRAL", "CONTRADICTION"]),
  entailmentScore: z.number().min(0).max(1),
  isHallucination: z.boolean()
}).strict();

export type TAntiHallucinationNliEntailmentCrossCheckInput = z.infer<typeof AntiHallucinationNliEntailmentCrossCheckInputSchema>;
export type TAntiHallucinationNliEntailmentCrossCheckOutput = z.infer<typeof AntiHallucinationNliEntailmentCrossCheckOutputSchema>;
```

## 3. Procedimento de Execução & Algoritmo
1. Extrai pares estruturados de premissa (fonte) e hipótese (afirmação).
2. Avalia a consistência lógica formal de implicação.
3. Se classificado como NEUTRAL ou CONTRADICTION, marca isHallucination=true.
4. Computa a margem de confiança da inferência.

## 4. Guardrails & Invariantes de Segurança
Hipótese classificada como neutra não pode ser aceita como fato comprovado; deve sofrer abstenção ou requerer mais evidência.
