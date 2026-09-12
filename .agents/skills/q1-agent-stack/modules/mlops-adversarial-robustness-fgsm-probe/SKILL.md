---
name: mlops-adversarial-robustness-fgsm-probe
description: "Sondagem de robustez adversarial em modelos de classificação via Fast Gradient Sign Method (FGSM)."
domain: mlops
status: unverified
source_repo: kreftamarcio/q1-agent-stack@1b359a22266ee4cbd73ae6c7d288d726b172d417:.agents/skills/q1-agent-stack/modules/mlops-adversarial-robustness-fgsm-probe/SKILL.md
license: MIT
---

# Mlops Adversarial Robustness Fgsm Probe

Adiciona ruído mínimo na direção do gradiente da função de perda para testar a resistência do modelo a perturbações maliciosas.

## 1. Gatilhos de Ativação & Recusa
- **Quando Usar:** Testes de penetração em modelos de segurança, biometria e direção autônoma.
- **Quando Recusar:** Modelos textuais que operam em espaço discreto de tokens onde gradiente direto contínuo não se aplica.

## 2. Contrato de Entrada e Saída (TypeScript / Zod)
```typescript
import { z } from "zod";

export const MlopsAdversarialRobustnessFgsmProbeInputSchema = z.object({
  inputData: z.array(z.number()),
  trueLabel: z.number().int().nonnegative(),
  epsilonPerturbation: z.number().positive().default(0.01)
}).strict();

export const MlopsAdversarialRobustnessFgsmProbeOutputSchema = z.object({
  isVulnerable: z.boolean(),
  adversarialPrediction: z.number().int().nonnegative(),
  confidenceDrop: z.number().min(0).max(1)
}).strict();

export type TMlopsAdversarialRobustnessFgsmProbeInput = z.infer<typeof MlopsAdversarialRobustnessFgsmProbeInputSchema>;
export type TMlopsAdversarialRobustnessFgsmProbeOutput = z.infer<typeof MlopsAdversarialRobustnessFgsmProbeOutputSchema>;
```

## 3. Procedimento de Execução & Algoritmo
1. Calcula o gradiente da perda com relação aos tensores de entrada.
2. Extrai o sinal do gradiente: sign(grad).
3. Aplica a perturbação multiplicada por epsilon: x_adv = x + epsilon * sign(grad).
4. Avalia se a predição do modelo se inverte com perturbação imperceptível.

## 4. Guardrails & Invariantes de Segurança
Modelos cuja acurácia colapsar sob perturbações com epsilon mínimo devem passar por treinamento adversarial.
