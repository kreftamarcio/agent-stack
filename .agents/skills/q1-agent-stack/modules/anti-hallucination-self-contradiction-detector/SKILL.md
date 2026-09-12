---
name: anti-hallucination-self-contradiction-detector
description: "Scanner de consistência interna que detecta proposições mutuamente excludentes ou contraditórias dentro do mesmo documento gerado."
domain: anti-hallucination
status: unverified
source_repo: sheenabrantleybfl8f-png/ski@f4f8be29b129502aecb8624940530915f04c380f:.agents/skills/q1-agent-stack/modules/anti-hallucination-self-contradiction-detector/SKILL.md
license: MIT
---

# Anti Hallucination Self Contradiction Detector

Compara todos os pares de afirmações geradas em busca de contradições lógicas diretas (A e ~A) ou assimetrias de atribuição.

## 1. Gatilhos de Ativação & Recusa
- **Quando Usar:** Relatórios extensos, sumários executivos e respostas longas geradas por agentes.
- **Quando Recusar:** Documentos deliberadamente dialéticos que expõem visões de mundo divergentes de múltiplos interlocutores.

## 2. Contrato de Entrada e Saída (TypeScript / Zod)
```typescript
import { z } from "zod";

export const AntiHallucinationSelfContradictionDetectorInputSchema = z.object({
  fullGeneratedText: z.string().min(50)
}).strict();

export const AntiHallucinationSelfContradictionDetectorOutputSchema = z.object({
  hasInternalContradictions: z.boolean(),
  contradictionPairs: z.array(z.object({
    statementA: z.string(),
    statementB: z.string(),
    explanation: z.string()
  })),
  consistencyScore: z.number().min(0).max(1)
}).strict();

export type TAntiHallucinationSelfContradictionDetectorInput = z.infer<typeof AntiHallucinationSelfContradictionDetectorInputSchema>;
export type TAntiHallucinationSelfContradictionDetectorOutput = z.infer<typeof AntiHallucinationSelfContradictionDetectorOutputSchema>;
```

## 3. Procedimento de Execução & Algoritmo
1. Decompõe o texto em afirmações declarativas essenciais.
2. Computa matriz de compatibilidade lógica entre pares de afirmações distantes no texto.
3. Sinaliza declarações onde um valor ou conclusão nega declaração anterior do mesmo texto.
4. Exige correção e reconciliação antes da entrega final.

## 4. Guardrails & Invariantes de Segurança
Documentos com contradições internas são bloqueados de publicação até resolução de paridade lógica.
