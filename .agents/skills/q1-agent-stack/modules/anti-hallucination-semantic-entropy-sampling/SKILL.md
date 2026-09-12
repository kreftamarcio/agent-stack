---
name: anti-hallucination-semantic-entropy-sampling
description: "Medição de incerteza do modelo através de amostragem de múltiplos caminhos semânticos e cálculo da entropia de agrupamento."
domain: anti-hallucination
status: unverified
source_repo: sheenabrantleybfl8f-png/ski@f4f8be29b129502aecb8624940530915f04c380f:.agents/skills/q1-agent-stack/modules/anti-hallucination-semantic-entropy-sampling/SKILL.md
license: MIT
---

# Anti Hallucination Semantic Entropy Sampling

Executa N amostragens com temperatura controlada e agrupa respostas por equivalência semântica para calcular a dispersão de entropia.

## 1. Gatilhos de Ativação & Recusa
- **Quando Usar:** Decisão de envio de respostas de alto risco em domínios médico, jurídico e financeiro.
- **Quando Recusar:** Chamadas de baixa latência em tempo real com orçamento de token unitário estrito.

## 2. Contrato de Entrada e Saída (TypeScript / Zod)
```typescript
import { z } from "zod";

export const AntiHallucinationSemanticEntropySamplingInputSchema = z.object({
  prompt: z.string(),
  samples: z.array(z.string()).min(3),
  entropyThreshold: z.number().min(0).max(5).default(1.2)
}).strict();

export const AntiHallucinationSemanticEntropySamplingOutputSchema = z.object({
  semanticEntropy: z.number().nonnegative(),
  clusterCount: z.number().int().positive(),
  confidenceLevel: z.enum(["HIGH", "MEDIUM", "LOW", "REJECTED"]),
  dominantClusterRatio: z.number().min(0).max(1)
}).strict();

export type TAntiHallucinationSemanticEntropySamplingInput = z.infer<typeof AntiHallucinationSemanticEntropySamplingInputSchema>;
export type TAntiHallucinationSemanticEntropySamplingOutput = z.infer<typeof AntiHallucinationSemanticEntropySamplingOutputSchema>;
```

## 3. Procedimento de Execução & Algoritmo
1. Normaliza as respostas amostradas e remove variações léxicas superficiais.
2. Computa matriz de equivalência semântica bidirecional entre as amostras.
3. Agrupa as respostas em clusters de significado idêntico.
4. Calcula a entropia de Shannon sobre a distribuição de probabilidade dos clusters.

## 4. Guardrails & Invariantes de Segurança
Entropia acima de threshold força rejeição ou solicitação explícita de esclarecimento ao usuário.
