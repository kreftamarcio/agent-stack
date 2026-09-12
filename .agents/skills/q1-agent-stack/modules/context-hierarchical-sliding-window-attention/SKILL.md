---
name: context-hierarchical-sliding-window-attention
description: "Gerenciamento hierárquico de janelas deslizantes de contexto com compressão de blocos antigos e preservação de tokens de atenção salientes."
domain: context
status: unverified
source_repo: kreftamarcio/q1-agent-stack@ce3c5c2a386bafedd05ab1500a5a18ed8aed3a18:.agents/skills/q1-agent-stack/modules/context-hierarchical-sliding-window-attention/SKILL.md
license: MIT
---

# Context Hierarchical Sliding Window Attention

Segmenta o histórico conversacional em múltiplos níveis de granularidade temporal, mantendo turnos recentes na íntegra e comprimindo turnos antigos em representações condensadas.

## 1. Gatilhos de Ativação & Recusa
- **Quando Usar:** Diálogos multi-turn de longa duração, copilotos interativos de codificação e fluxos de trabalho que excedem o limite de tokens da janela.
- **Quando Recusar:** Interações one-shot ou comandos simples sem dependência de estado conversacional anterior.

## 2. Contrato de Entrada e Saída (TypeScript / Zod)
```typescript
import { z } from "zod";

export const ContextHierarchicalSlidingWindowAttentionInputSchema = z.object({
  fullHistoryTurns: z.array(z.object({
    role: z.enum(["system", "user", "assistant"]),
    content: z.string(),
    turnIndex: z.number().int().nonnegative()
  })).min(1),
  maxTokenBudget: z.number().int().positive().default(8192),
  recentWindowSize: z.number().int().min(2).default(6)
}).strict();

export const ContextHierarchicalSlidingWindowAttentionOutputSchema = z.object({
  optimizedContext: z.array(z.record(z.any())),
  compressedTurnsCount: z.number().int().nonnegative(),
  tokensSaved: z.number().int().nonnegative(),
  contextFidelityScore: z.number().min(0).max(1)
}).strict();

export type TContextHierarchicalSlidingWindowAttentionInput = z.infer<typeof ContextHierarchicalSlidingWindowAttentionInputSchema>;
export type TContextHierarchicalSlidingWindowAttentionOutput = z.infer<typeof ContextHierarchicalSlidingWindowAttentionOutputSchema>;
```

## 3. Procedimento de Execução & Algoritmo
1. Mede a contagem de tokens de cada turno no histórico utilizando tokenizador padrão.
2. Preserva os N turnos mais recentes integralmente na janela ativa de atenção.
3. Identifica fatos invariantes e decisões nos turnos intermediários gerando sumários hierárquicos.
4. Descarta ruídos de conversa mantendo a coerência semântica dentro do orçamento de tokens.

## 4. Guardrails & Invariantes de Segurança
Nunca comprimir ou descartar mensagens do tipo 'system' que contenham restrições e regras canônicas de execução.
