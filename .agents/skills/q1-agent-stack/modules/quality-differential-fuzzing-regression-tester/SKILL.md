---
name: quality-differential-fuzzing-regression-tester
description: "Fuzzing diferencial comparando saídas entre implementação legada e novo componente refatorado."
domain: quality
status: unverified
source_repo: sheenabrantleybfl8f-png/ski@01bf1d9429af47e19301926412b9672b1ba8a751:.agents/skills/q1-agent-stack/modules/quality-differential-fuzzing-regression-tester/SKILL.md
license: MIT
---

# Quality Differential Fuzzing Regression Tester

Executa simultaneamente duas versões distintas de um mesmo algoritmo sobre uma corrente contínua de entradas geradas aleatoriamente, identificando qualquer divergência semântica nas respostas.

## 1. Gatilhos de Ativação & Recusa
- **Quando Usar:** Reescritas completas de bibliotecas críticas, substituição de bibliotecas de terceiros e otimizações de baixo nível.
- **Quando Recusar:** Componentes que introduziram mudanças intencionais de comportamento e contrato na nova versão.

## 2. Contrato de Entrada e Saída (TypeScript / Zod)
```typescript
import { z } from "zod";

export const QualityDifferentialFuzzingRegressionTesterInputSchema = z.object({
  legacyFunctionRef: z.string(),
  candidateFunctionRef: z.string(),
  iterationsCount: z.number().int().positive().default(1000)
}).strict();

export const QualityDifferentialFuzzingRegressionTesterOutputSchema = z.object({
  exactParityAchieved: z.boolean(),
  discrepanciesCount: z.number().int().nonnegative(),
  firstDivergentInput: z.unknown().optional()
}).strict();

export type TQualityDifferentialFuzzingRegressionTesterInput = z.infer<typeof QualityDifferentialFuzzingRegressionTesterInputSchema>;
export type TQualityDifferentialFuzzingRegressionTesterOutput = z.infer<typeof QualityDifferentialFuzzingRegressionTesterOutputSchema>;
```

## 3. Procedimento de Execução & Algoritmo
1. Configura o harness de teste executando em paralelo ambas as versões do componente.
2. Alimenta ambas as instâncias com a mesma semente de entrada gerada aleatoriamente.
3. Compara o resultado retornado, as exceções disparadas e os tipos dos dados.
4. Ao encontrar a primeira divergência, interrompe o teste e isola o caso para análise detalhada.

## 4. Guardrails & Invariantes de Segurança
Tratar qualquer divergência não justificada como bug crítico de regressão impeditivo de lançamento.
