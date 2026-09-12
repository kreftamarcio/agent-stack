---
name: context-persona-consistency-anchor
description: "Ancoragem de diretrizes de persona e restrições de comportamento impedindo desvio de tom em conversações longas."
domain: context
status: unverified
source_repo: sheenabrantleybfl8f-png/ski@ce3c5c2a386bafedd05ab1500a5a18ed8aed3a18:.agents/skills/q1-agent-stack/modules/context-persona-consistency-anchor/SKILL.md
license: MIT
---

# Context Persona Consistency Anchor

Monitora periodicamente o tom, estilo e regras operacionais das respostas do modelo, reinjetando restrições de persona quando detecta desvios comportamentais.

## 1. Gatilhos de Ativação & Recusa
- **Quando Usar:** Agentes autônomos de atendimento especializado, mentores pedagógicos e personas de governança rigorosa.
- **Quando Recusar:** Execuções de script de linha de comando diretas com saída bruta pura.

## 2. Contrato de Entrada e Saída (TypeScript / Zod)
```typescript
import { z } from "zod";

export const ContextPersonaConsistencyAnchorInputSchema = z.object({
  personaContractId: z.string(),
  conversationTurnsCount: z.number().int().positive(),
  recentModelResponses: z.array(z.string()).min(1)
}).strict();

export const ContextPersonaConsistencyAnchorOutputSchema = z.object({
  driftDetected: z.boolean(),
  driftDimension: z.string().optional(),
  reinjectedAnchorPrompt: z.string().optional(),
  consistencyScore: z.number().min(0).max(1)
}).strict();

export type TContextPersonaConsistencyAnchorInput = z.infer<typeof ContextPersonaConsistencyAnchorInputSchema>;
export type TContextPersonaConsistencyAnchorOutput = z.infer<typeof ContextPersonaConsistencyAnchorOutputSchema>;
```

## 3. Procedimento de Execução & Algoritmo
1. Avalia o perfil linguístico e estilístico das últimas respostas do modelo contra a especificação da persona.
2. Computa a distância semântica em relação aos atributos obrigatórios de comportamento.
3. Se a pontuação de conformidade cair abaixo de 0.90, detecta drift de persona.
4. Monta e reinjeta âncora corretiva compacta na cabeça do próximo turno de contexto.

## 4. Guardrails & Invariantes de Segurança
A reinjeção de âncoras de persona não deve consumir mais de 5% do orçamento total de tokens do turno.
