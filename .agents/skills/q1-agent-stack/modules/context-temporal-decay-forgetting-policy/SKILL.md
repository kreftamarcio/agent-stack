---
name: context-temporal-decay-forgetting-policy
description: "Política de decaimento temporal e esquecimento controlado de fatos efêmeros em sessões longas multi-turn."
domain: context
status: unverified
source_repo: kreftamarcio/q1-agent-stack@ce3c5c2a386bafedd05ab1500a5a18ed8aed3a18:.agents/skills/q1-agent-stack/modules/context-temporal-decay-forgetting-policy/SKILL.md
license: MIT
---

# Context Temporal Decay Forgetting Policy

Aplica função de decaimento exponencial à relevância de observações transitórias (logs de erro já corrigidos, estados temporários de tela).

## 1. Gatilhos de Ativação & Recusa
- **Quando Usar:** Sessões de depuração prolongadas em que hipóteses descartadas devem ser gradualmente esquecidas para não confundir o modelo.
- **Quando Recusar:** Armazenamento de decisões definitivas de arquitetura e requisitos de conformidade que são permanentes.

## 2. Contrato de Entrada e Saída (TypeScript / Zod)
```typescript
import { z } from "zod";

export const ContextTemporalDecayForgettingPolicyInputSchema = z.object({
  memoryItems: z.array(z.object({
    id: z.string(),
    content: z.string(),
    isPermanent: z.boolean(),
    createdAtTurn: z.number().int().nonnegative(),
    lastAccessedTurn: z.number().int().nonnegative()
  })),
  currentTurn: z.number().int().positive(),
  halfLifeTurns: z.number().positive().default(5)
}).strict();

export const ContextTemporalDecayForgettingPolicyOutputSchema = z.object({
  activeMemories: z.array(z.string()),
  evictedMemoryIds: z.array(z.string()),
  decaySummary: z.record(z.number())
}).strict();

export type TContextTemporalDecayForgettingPolicyInput = z.infer<typeof ContextTemporalDecayForgettingPolicyInputSchema>;
export type TContextTemporalDecayForgettingPolicyOutput = z.infer<typeof ContextTemporalDecayForgettingPolicyOutputSchema>;
```

## 3. Procedimento de Execução & Algoritmo
1. Avalia cada item de memória verificando a flag de permanência.
2. Para itens não permanentes, calcula a taxa de decaimento: score = exp(-0.693 * (currentTurn - lastAccessedTurn) / halfLifeTurns).
3. Se o score decair abaixo do limiar de relevância mínima (0.2), move o item para arquivo inativo.
4. Preserva os itens ativos e permanentes no contexto operacional imediato.

## 4. Guardrails & Invariantes de Segurança
Memórias marcadas com isPermanent = true nunca devem sofrer decaimento ou despejo automático.
