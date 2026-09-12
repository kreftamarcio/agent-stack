---
name: quality-flaky-test-statistical-triage
description: "Identificação e quarentena de testes intermitentes utilizando distribuição binomial e repetições controladas."
domain: quality
status: unverified
source_repo: kreftamarcio/q1-agent-stack@01bf1d9429af47e19301926412b9672b1ba8a751:.agents/skills/q1-agent-stack/modules/quality-flaky-test-statistical-triage/SKILL.md
license: MIT
---

# Quality Flaky Test Statistical Triage

Executa testes suspeitos de intermitência repetidas vezes em condições variáveis de carga, calculando a probabilidade de falha espúria e isolando o teste em quarentena.

## 1. Gatilhos de Ativação & Recusa
- **Quando Usar:** Suítes de CI com falhas esporádicas não reproduzíveis localmente.
- **Quando Recusar:** Falhas determinísticas onde o código está consistentemente quebrado.

## 2. Contrato de Entrada e Saída (TypeScript / Zod)
```typescript
import { z } from "zod";

export const QualityFlakyTestStatisticalTriageInputSchema = z.object({
  testIdentifier: z.string(),
  repetitionCount: z.number().int().min(10).max(100).default(30),
  concurrencyVariation: z.boolean().default(true)
}).strict();

export const QualityFlakyTestStatisticalTriageOutputSchema = z.object({
  isFlaky: z.boolean(),
  passCount: z.number().int().nonnegative(),
  failCount: z.number().int().nonnegative(),
  failureRate: z.number().min(0).max(1),
  quarantineRecommended: z.boolean()
}).strict();

export type TQualityFlakyTestStatisticalTriageInput = z.infer<typeof QualityFlakyTestStatisticalTriageInputSchema>;
export type TQualityFlakyTestStatisticalTriageOutput = z.infer<typeof QualityFlakyTestStatisticalTriageOutputSchema>;
```

## 3. Procedimento de Execução & Algoritmo
1. Executa o teste isolado N vezes sob rotação de sementes aleatórias e carga de CPU variável.
2. Coleta o registro de cada execução computando a taxa de sucesso e falha.
3. Se o teste apresentar status misto de aprovação e falha com o mesmo código, classifica como intermitente.
4. Emite diretiva de quarentena impedindo que o teste bloqueie o pipeline de desenvolvimento principal.

## 4. Guardrails & Invariantes de Segurança
Não mascarar testes com retries ilimitados; toda intermitência requer abertura de ticket corretivo prioritário.
