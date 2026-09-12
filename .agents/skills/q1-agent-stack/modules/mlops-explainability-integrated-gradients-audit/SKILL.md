---
name: mlops-explainability-integrated-gradients-audit
description: "Atribuição de relevância de features em modelos de rede neural via método axiomático de Gradientes Integrados."
domain: mlops
status: unverified
source_repo: kreftamarcio/q1-agent-stack@1b359a22266ee4cbd73ae6c7d288d726b172d417:.agents/skills/q1-agent-stack/modules/mlops-explainability-integrated-gradients-audit/SKILL.md
license: MIT
---

# Mlops Explainability Integrated Gradients Audit

Calcula a integral dos gradientes da saída do modelo ao longo do caminho linear entre um ponto de baseline neutro e a entrada real.

## 1. Gatilhos de Ativação & Recusa
- **Quando Usar:** Auditoria de explicabilidade de modelos de deep learning para conformidade regulatória e detecção de viés.
- **Quando Recusar:** Modelos baseados em árvores de decisão simples onde SHAP TreeExplainer é analiticamente exato e mais veloz.

## 2. Contrato de Entrada e Saída (TypeScript / Zod)
```typescript
import { z } from "zod";

export const MlopsExplainabilityIntegratedGradientsAuditInputSchema = z.object({
  inputTensor: z.array(z.number()),
  baselineTensor: z.array(z.number()),
  targetClassIndex: z.number().int().nonnegative(),
  interpolationSteps: z.number().int().min(20).default(50)
}).strict();

export const MlopsExplainabilityIntegratedGradientsAuditOutputSchema = z.object({
  featureAttributions: z.array(z.number()),
  convergenceDelta: z.number().nonnegative(),
  isAttributionReliable: z.boolean()
}).strict();

export type TMlopsExplainabilityIntegratedGradientsAuditInput = z.infer<typeof MlopsExplainabilityIntegratedGradientsAuditInputSchema>;
export type TMlopsExplainabilityIntegratedGradientsAuditOutput = z.infer<typeof MlopsExplainabilityIntegratedGradientsAuditOutputSchema>;
```

## 3. Procedimento de Execução & Algoritmo
1. Gera N pontos interpolados linearmente entre o baseline e a entrada.
2. Computa os gradientes da classe alvo com relação à entrada em cada ponto.
3. Aplica aproximação numérica da integral (regra de Riemann ou trapézio).
4. Multiplica pelo desvio (input - baseline) para obter as atribuições finais.

## 4. Guardrails & Invariantes de Segurança
Se o erro de convergência da integral (delta) for superior a 5%, a atribuição deve ser recalculada com mais passos.
