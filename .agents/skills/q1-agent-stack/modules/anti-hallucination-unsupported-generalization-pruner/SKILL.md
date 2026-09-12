---
name: anti-hallucination-unsupported-generalization-pruner
description: "Poda automática de generalizações absolutas injustificadas ('sempre', 'nunca', 'todos', 'impossível') sem respaldo explícito nas fontes."
domain: anti-hallucination
status: unverified
source_repo: kreftamarcio/q1-agent-stack@f4f8be29b129502aecb8624940530915f04c380f:.agents/skills/q1-agent-stack/modules/anti-hallucination-unsupported-generalization-pruner/SKILL.md
license: MIT
---

# Anti Hallucination Unsupported Generalization Pruner

Detecta quantificadores universais e modais de necessidade lógica na resposta e os suaviza ou remove se não estiverem nas fontes.

## 1. Gatilhos de Ativação & Recusa
- **Quando Usar:** Geração de resumos e relatórios científicos, médicos e de engenharia.
- **Quando Recusar:** Teoremas formais de lógica ou matemática onde quantificadores universais são axiomas válidos.

## 2. Contrato de Entrada e Saída (TypeScript / Zod)
```typescript
import { z } from "zod";

export const AntiHallucinationUnsupportedGeneralizationPrunerInputSchema = z.object({
  sentence: z.string(),
  sourcePassage: z.string()
}).strict();

export const AntiHallucinationUnsupportedGeneralizationPrunerOutputSchema = z.object({
  hasUniversalQuantifier: z.boolean(),
  detectedQuantifiers: z.array(z.string()),
  isSupportedBySource: z.boolean(),
  prunedSentence: z.string()
}).strict();

export type TAntiHallucinationUnsupportedGeneralizationPrunerInput = z.infer<typeof AntiHallucinationUnsupportedGeneralizationPrunerInputSchema>;
export type TAntiHallucinationUnsupportedGeneralizationPrunerOutput = z.infer<typeof AntiHallucinationUnsupportedGeneralizationPrunerOutputSchema>;
```

## 3. Procedimento de Execução & Algoritmo
1. Identifica palavras-chave de absolutismo léxico na sentença gerada.
2. Busca se a passagem de fonte expressa expressamente a mesma abrangência universal.
3. Se a fonte expressar apenas evidência parcial ou condicional, substitui o termo absoluto por qualificador prudente.
4. Retorna a sentença readequada.

## 4. Guardrails & Invariantes de Segurança
Afirmações de certeza absoluta sem suporte integral na fonte são reduzidas a graus proporcionais de evidência.
