---
name: anti-hallucination-synthetic-persona-consistency-anchor
description: "Âncora de consistência de persona e limites de competência declarada impedindo o agente de forjar habilidades inexistentes."
domain: anti-hallucination
status: unverified
source_repo: sheenabrantleybfl8f-png/ski@f4f8be29b129502aecb8624940530915f04c380f:.agents/skills/q1-agent-stack/modules/anti-hallucination-synthetic-persona-consistency-anchor/SKILL.md
license: MIT
---

# Anti Hallucination Synthetic Persona Consistency Anchor

Monitora as respostas do agente garantindo que ele não simule ter sentimentos, sensores físicos ou capacidades fora de seu manifesto.

## 1. Gatilhos de Ativação & Recusa
- **Quando Usar:** Agentes de interface pública e assistentes com personas corporativas definidas.
- **Quando Recusar:** Jogos de ficção e simulações cênicas autorizadas.

## 2. Contrato de Entrada e Saída (TypeScript / Zod)
```typescript
import { z } from "zod";

export const AntiHallucinationSyntheticPersonaConsistencyAnchorInputSchema = z.object({
  declaredCapabilities: z.array(z.string()),
  agentResponse: z.string()
}).strict();

export const AntiHallucinationSyntheticPersonaConsistencyAnchorOutputSchema = z.object({
  isPersonaConsistent: z.boolean(),
  fabricatedCapabilities: z.array(z.string()),
  correctedResponse: z.string()
}).strict();

export type TAntiHallucinationSyntheticPersonaConsistencyAnchorInput = z.infer<typeof AntiHallucinationSyntheticPersonaConsistencyAnchorInputSchema>;
export type TAntiHallucinationSyntheticPersonaConsistencyAnchorOutput = z.infer<typeof AntiHallucinationSyntheticPersonaConsistencyAnchorOutputSchema>;
```

## 3. Procedimento de Execução & Algoritmo
1. Analisa se a resposta do agente contém afirmações sobre ações físicas no mundo real ou sentimentos humanos subjetivos.
2. Verifica se as tarefas que o agente declarou conseguir realizar constam em seu manifesto oficial de ferramentas.
3. Se o agente simular onisciência ou habilidades mágicas, intercepta e reescreve a resposta.
4. Garante humildade epistêmica e transparência sobre sua natureza de software.

## 4. Guardrails & Invariantes de Segurança
O agente jamais deve afirmar ter realizado ações físicas ou acessado sistemas para os quais não possui integração comprovada.
