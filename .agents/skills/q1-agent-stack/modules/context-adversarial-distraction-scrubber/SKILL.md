---
name: context-adversarial-distraction-scrubber
description: "Remoção de informações irrelevantes ou de distração em prompts longos para mitigar o efeito lost in the middle."
domain: context
status: unverified
source_repo: kreftamarcio/q1-agent-stack@ce3c5c2a386bafedd05ab1500a5a18ed8aed3a18:.agents/skills/q1-agent-stack/modules/context-adversarial-distraction-scrubber/SKILL.md
license: MIT
---

# Context Adversarial Distraction Scrubber

Filtra ruídos contextuais e sentenças que não possuem relação causal com o problema atual, prevenindo que o modelo perca foco nas instruções principais.

## 1. Gatilhos de Ativação & Recusa
- **Quando Usar:** Contextos que ultrapassam 50.000 tokens alimentados por logs extensos, dumps de banco ou threads longas.
- **Quando Recusar:** Auditorias de segurança que exigem análise da totalidade dos bytes não modificados de um artefato.

## 2. Contrato de Entrada e Saída (TypeScript / Zod)
```typescript
import { z } from "zod";

export const ContextAdversarialDistractionScrubberInputSchema = z.object({
  rawPromptText: z.string(),
  coreTaskObjective: z.string(),
  scrubbingAggressiveness: z.enum(["CONSERVATIVE", "BALANCED", "AGGRESSIVE"]).default("BALANCED")
}).strict();

export const ContextAdversarialDistractionScrubberOutputSchema = z.object({
  scrubbedPromptText: z.string(),
  distractingTokensRemovedCount: z.number().int().nonnegative(),
  focusDensityScore: z.number().min(0).max(1)
}).strict();

export type TContextAdversarialDistractionScrubberInput = z.infer<typeof ContextAdversarialDistractionScrubberInputSchema>;
export type TContextAdversarialDistractionScrubberOutput = z.infer<typeof ContextAdversarialDistractionScrubberOutputSchema>;
```

## 3. Procedimento de Execução & Algoritmo
1. Calcula a correlação semântica entre cada bloco do prompt e o objetivo central da tarefa.
2. Identifica trechos laterais irrelevantes, piadas, conversas casuais ou logs repetitivos.
3. Remove os blocos distratores mantendo a fluidez estrutural do documento.
4. Comprova que a densidade de foco do prompt resultante é significativamente superior à original.

## 4. Guardrails & Invariantes de Segurança
Nunca remover trechos que descrevam mensagens de erro ou restrições de segurança estritas da tarefa.
