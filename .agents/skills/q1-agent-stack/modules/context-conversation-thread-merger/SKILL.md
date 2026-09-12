---
name: context-conversation-thread-merger
description: "Fusão e resolução de bifurcações de conversação paralela em linha do tempo coerente e linearizada."
domain: context
status: unverified
source_repo: sheenabrantleybfl8f-png/ski@ce3c5c2a386bafedd05ab1500a5a18ed8aed3a18:.agents/skills/q1-agent-stack/modules/context-conversation-thread-merger/SKILL.md
license: MIT
---

# Context Conversation Thread Merger

Reconcilia ramos de diálogo explorados paralelamente por diferentes subagentes unificando conclusões consistentes em uma única linha histórica.

## 1. Gatilhos de Ativação & Recusa
- **Quando Usar:** Árvores de pensamento (Tree of Thoughts) e exploração de hipóteses divergentes em sessões complexas de diagnóstico.
- **Quando Recusar:** Fluxos de conversa lineares estritamente sequenciais.

## 2. Contrato de Entrada e Saída (TypeScript / Zod)
```typescript
import { z } from "zod";

export const ContextConversationThreadMergerInputSchema = z.object({
  branchThreads: z.array(z.object({
    branchId: z.string(),
    turns: z.array(z.record(z.any())),
    verdict: z.enum(["SUCCESS", "DEAD_END", "PRUNED"])
  })).min(2)
}).strict();

export const ContextConversationThreadMergerOutputSchema = z.object({
  linearizedThread: z.array(z.record(z.any())),
  mergedBranchesCount: z.number().int().positive(),
  discardedDeadEndsCount: z.number().int().nonnegative()
}).strict();

export type TContextConversationThreadMergerInput = z.infer<typeof ContextConversationThreadMergerInputSchema>;
export type TContextConversationThreadMergerOutput = z.infer<typeof ContextConversationThreadMergerOutputSchema>;
```

## 3. Procedimento de Execução & Algoritmo
1. Descarta completamente os ramos classificados com veredito DEAD_END ou PRUNED.
2. Ordena cronologicamente os passos dos ramos com veredito SUCCESS com base nos timestamps das ações.
3. Remove afirmações duplicadas e reconcilia dependências causais entre as descobertas.
4. Emite a sequência final linearizada pronta para consumo como histórico consolidado.

## 4. Guardrails & Invariantes de Segurança
Garantir que premissas refutadas em ramos descartados não vazem para a linha do tempo linearizada final.
