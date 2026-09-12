---
name: anti-hallucination-numeric-boundary-unit-checker
description: "Validador de coerência numérica, ordens de grandeza, operações aritméticas e compatibilidade de unidades de medida."
domain: anti-hallucination
status: unverified
source_repo: sheenabrantleybfl8f-png/ski@f4f8be29b129502aecb8624940530915f04c380f:.agents/skills/q1-agent-stack/modules/anti-hallucination-numeric-boundary-unit-checker/SKILL.md
license: MIT
---

# Anti Hallucination Numeric Boundary Unit Checker

Analisa números, moedas, porcentagens e unidades métricas no texto gerado, verificando consistência com as fontes primárias.

## 1. Gatilhos de Ativação & Recusa
- **Quando Usar:** Relatórios financeiros, métricas operacionais, dados de telemetria e dosagens científicas.
- **Quando Recusar:** Textos qualitativos descritivos sem menção a dados quantitativos.

## 2. Contrato de Entrada e Saída (TypeScript / Zod)
```typescript
import { z } from "zod";

export const AntiHallucinationNumericBoundaryUnitCheckerInputSchema = z.object({
  generatedNumbers: z.array(z.object({
    value: z.number(),
    unit: z.string(),
    context: z.string()
  })),
  sourceNumbers: z.array(z.object({
    value: z.number(),
    unit: z.string()
  }))
}).strict();

export const AntiHallucinationNumericBoundaryUnitCheckerOutputSchema = z.object({
  isNumericallyConsistent: z.boolean(),
  discrepancies: z.array(z.string()),
  relativeErrorMax: z.number().nonnegative()
}).strict();

export type TAntiHallucinationNumericBoundaryUnitCheckerInput = z.infer<typeof AntiHallucinationNumericBoundaryUnitCheckerInputSchema>;
export type TAntiHallucinationNumericBoundaryUnitCheckerOutput = z.infer<typeof AntiHallucinationNumericBoundaryUnitCheckerOutputSchema>;
```

## 3. Procedimento de Execução & Algoritmo
1. Converte unidades para o sistema padrão comum (ex: kg para g, USD para BRL se aplicável).
2. Compara cada valor gerado com os valores correspondentes nos documentos-fonte.
3. Verifica cálculos intermediários (somas, médias, proporções).
4. Se houver divergência além da tolerância de arredondamento, rejeita o claim.

## 4. Guardrails & Invariantes de Segurança
Números não rastreados diretamente em fontes primárias são rejeitados com tolerância zero para inventividade.
