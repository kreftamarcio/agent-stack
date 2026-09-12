---
name: anti-hallucination-context-window-lost-in-middle-rescuer
description: "Re-injeção e re-ranqueamento dinâmico de evidências para combater a degradação de atenção no meio da janela de contexto ('Lost in the Middle')."
domain: anti-hallucination
status: unverified
source_repo: sheenabrantleybfl8f-png/ski@f4f8be29b129502aecb8624940530915f04c380f:.agents/skills/q1-agent-stack/modules/anti-hallucination-context-window-lost-in-middle-rescuer/SKILL.md
license: MIT
---

# Anti Hallucination Context Window Lost In Middle Rescuer

Reorganiza os trechos de evidência recuperados colocando as passagens de maior relevância nas extremidades do contexto (início e fim).

## 1. Gatilhos de Ativação & Recusa
- **Quando Usar:** Prompts longos com mais de 10 passagens de contexto ou janelas superiores a 16k tokens.
- **Quando Recusar:** Prompts concisos com menos de 3 passagens curtas de contexto.

## 2. Contrato de Entrada e Saída (TypeScript / Zod)
```typescript
import { z } from "zod";

export const AntiHallucinationContextWindowLostInMiddleRescuerInputSchema = z.object({
  passages: z.array(z.object({
    passageId: z.string(),
    text: z.string(),
    relevanceScore: z.number()
  })).min(3)
}).strict();

export const AntiHallucinationContextWindowLostInMiddleRescuerOutputSchema = z.object({
  orderedPassages: z.array(z.string()),
  layoutStrategy: z.string(),
  edgeDistributionConfidence: z.number().min(0).max(1)
}).strict();

export type TAntiHallucinationContextWindowLostInMiddleRescuerInput = z.infer<typeof AntiHallucinationContextWindowLostInMiddleRescuerInputSchema>;
export type TAntiHallucinationContextWindowLostInMiddleRescuerOutput = z.infer<typeof AntiHallucinationContextWindowLostInMiddleRescuerOutputSchema>;
```

## 3. Procedimento de Execução & Algoritmo
1. Ordena passagens pelo score de relevância decrescente.
2. Distribui as passagens de maior relevância alternadamente no topo e na cauda do prompt.
3. Posiciona passagens de contexto suplementar no centro geométrico da janela.
4. Monta o contexto final otimizando os padrões de atenção do transformer.

## 4. Guardrails & Invariantes de Segurança
Evidências críticas nunca devem permanecer confinadas na faixa central desatenta de contextos volumosos.
