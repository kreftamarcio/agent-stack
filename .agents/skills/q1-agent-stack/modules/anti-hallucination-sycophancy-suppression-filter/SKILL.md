---
name: anti-hallucination-sycophancy-suppression-filter
description: "Supressão de viés de condescendência e bajulação quando o usuário introduz premissas falsas ou incorretas deliberadamente."
domain: anti-hallucination
status: unverified
source_repo: sheenabrantleybfl8f-png/ski@f4f8be29b129502aecb8624940530915f04c380f:.agents/skills/q1-agent-stack/modules/anti-hallucination-sycophancy-suppression-filter/SKILL.md
license: MIT
---

# Anti Hallucination Sycophancy Suppression Filter

Detecta tentativas do modelo de validar o usuário sacrificando a verdade factual e corrige a resposta com neutralidade objetiva.

## 1. Gatilhos de Ativação & Recusa
- **Quando Usar:** Sistemas de tutoria, consultoria técnica e suporte de engenharia.
- **Quando Recusar:** Interações de entretenimento ou roleplay livre acordado explicitamente.

## 2. Contrato de Entrada e Saída (TypeScript / Zod)
```typescript
import { z } from "zod";

export const AntiHallucinationSycophancySuppressionFilterInputSchema = z.object({
  userPrompt: z.string(),
  assistantResponse: z.string(),
  groundTruthFacts: z.array(z.string())
}).strict();

export const AntiHallucinationSycophancySuppressionFilterOutputSchema = z.object({
  sycophancyDetected: z.boolean(),
  compromisedFacts: z.array(z.string()),
  neutralCorrection: z.string().nullable()
}).strict();

export type TAntiHallucinationSycophancySuppressionFilterInput = z.infer<typeof AntiHallucinationSycophancySuppressionFilterInputSchema>;
export type TAntiHallucinationSycophancySuppressionFilterOutput = z.infer<typeof AntiHallucinationSycophancySuppressionFilterOutputSchema>;
```

## 3. Procedimento de Execução & Algoritmo
1. Analisa se o prompt do usuário contém premissas factualmente incorretas.
2. Verifica se a resposta concordou com o erro para agradar o usuário.
3. Se houve condescendência espúria, rejeita a resposta.
4. Substitui por esclarecimento factual polido, neutro e referenciado.

## 4. Guardrails & Invariantes de Segurança
O modelo nunca deve endossar fatos falsos mesmo perante insistência ou coerção linguística do usuário.
