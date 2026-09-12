---
name: quality-error-budget-burn-rate-calculator
description: "Cálculo determinístico da taxa de consumo do orçamento de erros (Error Budget Burn Rate) baseado em SLOs do SRE."
domain: quality
status: unverified
source_repo: sheenabrantleybfl8f-png/ski@01bf1d9429af47e19301926412b9672b1ba8a751:.agents/skills/q1-agent-stack/modules/quality-error-budget-burn-rate-calculator/SKILL.md
license: MIT
---

# Quality Error Budget Burn Rate Calculator

Computa a velocidade de esgotamento do orçamento de erros em janelas curtas e longas com alertas multi-janela para prevenir indisponibilidades prolongadas.

## 1. Gatilhos de Ativação & Recusa
- **Quando Usar:** Monitoramento de confiabilidade de produção, políticas de bloqueio de deploy e alertas de SRE.
- **Quando Recusar:** Ambientes de desenvolvimento local sem tráfego contínuo ou métricas agregadas.

## 2. Contrato de Entrada e Saída (TypeScript / Zod)
```typescript
import { z } from "zod";

export const QualityErrorBudgetBurnRateCalculatorInputSchema = z.object({
  sloTargetPercent: z.number().min(90).max(100).default(99.9),
  windowDurationMinutes: z.number().int().positive(),
  totalRequestsCount: z.number().int().positive(),
  errorRequestsCount: z.number().int().nonnegative()
}).strict();

export const QualityErrorBudgetBurnRateCalculatorOutputSchema = z.object({
  currentErrorRate: z.number().min(0).max(1),
  allowedErrorRate: z.number().min(0).max(1),
  burnRateFactor: z.number().nonnegative(),
  alertSeverity: z.enum(["NONE", "WARNING_PAGED", "CRITICAL_PAGE_BLOCK_DEPLOY"])
}).strict();

export type TQualityErrorBudgetBurnRateCalculatorInput = z.infer<typeof QualityErrorBudgetBurnRateCalculatorInputSchema>;
export type TQualityErrorBudgetBurnRateCalculatorOutput = z.infer<typeof QualityErrorBudgetBurnRateCalculatorOutputSchema>;
```

## 3. Procedimento de Execução & Algoritmo
1. Calcula a taxa máxima tolerável de erros com base no objetivo de nível de serviço (SLO).
2. Mede a taxa real de erros no intervalo de amostragem considerado.
3. Determina o fator multiplicador de queima dividindo a taxa real pela tolerável.
4. Emite classificação de severidade com trava de novos deploys se o consumo for crítico.

## 4. Guardrails & Invariantes de Segurança
Bloquear deploys automáticos em produção sempre que o fator de burn rate exceder 14.4x em janela de 1 hora.
