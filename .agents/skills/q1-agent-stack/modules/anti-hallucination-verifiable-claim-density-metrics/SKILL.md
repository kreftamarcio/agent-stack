---
name: anti-hallucination-verifiable-claim-density-metrics
description: "Cálculo da densidade de claims auditáveis versus retórica e palavras vazias de preenchimento (Factual Density Score)."
domain: anti-hallucination
status: unverified
source_repo: sheenabrantleybfl8f-png/ski@f4f8be29b129502aecb8624940530915f04c380f:.agents/skills/q1-agent-stack/modules/anti-hallucination-verifiable-claim-density-metrics/SKILL.md
license: MIT
---

# Anti Hallucination Verifiable Claim Density Metrics

Quantifica a porcentagem de sentenças que contêm informações com valor de verdade verificável frente ao total de tokens produzidos.

## 1. Gatilhos de Ativação & Recusa
- **Quando Usar:** Avaliação de qualidade e densidade informacional de saídas de LLMs em tarefas técnicas.
- **Quando Recusar:** Textos de saudação ou comunicação interpessoal informal.

## 2. Contrato de Entrada e Saída (TypeScript / Zod)
```typescript
import { z } from "zod";

export const AntiHallucinationVerifiableClaimDensityMetricsInputSchema = z.object({
  generatedContent: z.string()
}).strict();

export const AntiHallucinationVerifiableClaimDensityMetricsOutputSchema = z.object({
  verifiableClaimDensity: z.number().min(0).max(1),
  fluffWordRatio: z.number().min(0).max(1),
  totalVerifiableClaims: z.number().int().nonnegative(),
  qualityVerdict: z.enum(["DENSE", "ACCEPTABLE", "SUPERFICIAL_SLOP"])
}).strict();

export type TAntiHallucinationVerifiableClaimDensityMetricsInput = z.infer<typeof AntiHallucinationVerifiableClaimDensityMetricsInputSchema>;
export type TAntiHallucinationVerifiableClaimDensityMetricsOutput = z.infer<typeof AntiHallucinationVerifiableClaimDensityMetricsOutputSchema>;
```

## 3. Procedimento de Execução & Algoritmo
1. Identifica predicados de atribuição factual (quem, quando, quanto, onde, qual resultado).
2. Calcula a proporção entre palavras funcionais e palavras de conteúdo factual comprovável.
3. Identifica adjetivação vazia ('revolucionário', 'impressionante', 'de ponta') sem métrica associada.
4. Emite score consolidado de densidade factual.

## 4. Guardrails & Invariantes de Segurança
Textos com densidade inferior ao limiar mínimo são rejeitados como 'slop' vazio.
