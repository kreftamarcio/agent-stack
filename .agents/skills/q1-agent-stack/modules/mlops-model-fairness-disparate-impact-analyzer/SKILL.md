---
name: mlops-model-fairness-disparate-impact-analyzer
description: "Auditoria de equidade algorítmica e cálculo da razão de impacto disparatado (Disparate Impact Ratio) para grupos protegidos."
domain: mlops
status: unverified
source_repo: kreftamarcio/q1-agent-stack@1b359a22266ee4cbd73ae6c7d288d726b172d417:.agents/skills/q1-agent-stack/modules/mlops-model-fairness-disparate-impact-analyzer/SKILL.md
license: MIT
---

# Mlops Model Fairness Disparate Impact Analyzer

Verifica se a taxa de seleção favorável de um grupo protegido é proporcional à taxa de seleção do grupo de controle conforme a regra dos 4/5 (80%).

## 1. Gatilhos de Ativação & Recusa
- **Quando Usar:** Modelos de pontuação de crédito, admissão, recrutamento e precificação de seguros.
- **Quando Recusar:** Tarefas técnicas de visão computacional de objetos inanimados ou compressão de dados.

## 2. Contrato de Entrada e Saída (TypeScript / Zod)
```typescript
import { z } from "zod";

export const MlopsModelFairnessDisparateImpactAnalyzerInputSchema = z.object({
  protectedGroupFavorableCount: z.number().int().nonnegative(),
  protectedGroupTotal: z.number().int().positive(),
  controlGroupFavorableCount: z.number().int().nonnegative(),
  controlGroupTotal: z.number().int().positive()
}).strict();

export const MlopsModelFairnessDisparateImpactAnalyzerOutputSchema = z.object({
  disparateImpactRatio: z.number().nonnegative(),
  violatesEightyPercentRule: z.boolean(),
  fairnessVerdict: z.enum(["FAIR", "POTENTIAL_BIAS", "SEVERE_DISPARITY"])

}).strict();

export type TMlopsModelFairnessDisparateImpactAnalyzerInput = z.infer<typeof MlopsModelFairnessDisparateImpactAnalyzerInputSchema>;
export type TMlopsModelFairnessDisparateImpactAnalyzerOutput = z.infer<typeof MlopsModelFairnessDisparateImpactAnalyzerOutputSchema>;
```

## 3. Procedimento de Execução & Algoritmo
1. Calcula a taxa de aprovação do grupo protegido: R_p = F_p / T_p.
2. Calcula a taxa de aprovação do grupo de controle: R_c = F_c / T_c.
3. Computa a razão de impacto disparatado: DI = R_p / R_c.
4. Se DI < 0.80, declara violação da regra de equidade dos 80% e emite relatório de desconformidade.

## 4. Guardrails & Invariantes de Segurança
Modelos que violam a regra dos 80% são reprovados para implantação em produção até re-balanceamento.
