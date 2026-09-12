---
name: context-diff-based-state-propagation
description: "Propagação de estado entre nós de grafo através de deltas e diffs semânticos minimizando sobrecarga de tokens."
domain: context
status: unverified
source_repo: sheenabrantleybfl8f-png/ski@ce3c5c2a386bafedd05ab1500a5a18ed8aed3a18:.agents/skills/q1-agent-stack/modules/context-diff-based-state-propagation/SKILL.md
license: MIT
---

# Context Diff Based State Propagation

Transmite apenas as diferenças estruturais (JSON Patch / Git diff) entre passos sucessivos de execução em vez de reenviar todo o estado do sistema.

## 1. Gatilhos de Ativação & Recusa
- **Quando Usar:** Comunicação entre múltiplos agentes trabalhando concorrentemente na mesma base de arquivos de código.
- **Quando Recusar:** Inicialização de um novo agente a partir do zero onde o estado completo é exigido.

## 2. Contrato de Entrada e Saída (TypeScript / Zod)
```typescript
import { z } from "zod";

export const ContextDiffBasedStatePropagationInputSchema = z.object({
  baseStateHash: z.string().regex(/^[0-9a-f]{64}$/),
  currentStatePayload: z.record(z.any()),
  targetNodeId: z.string()
}).strict();

export const ContextDiffBasedStatePropagationOutputSchema = z.object({
  diffPatchJson: z.array(z.record(z.any())),
  resultingStateHash: z.string().regex(/^[0-9a-f]{64}$/),
  payloadReductionPercent: z.number().min(0).max(100)
}).strict();

export type TContextDiffBasedStatePropagationInput = z.infer<typeof ContextDiffBasedStatePropagationInputSchema>;
export type TContextDiffBasedStatePropagationOutput = z.infer<typeof ContextDiffBasedStatePropagationOutputSchema>;
```

## 3. Procedimento de Execução & Algoritmo
1. Recupera o snapshot do estado base referenciado pelo hash criptográfico.
2. Computa o delta canônico RFC 6902 (JSON Patch) entre o estado base e o estado atual.
3. Serializa o array de operações de adição, modificação e remoção.
4. Envia apenas o patch ao nó destinatário, que o aplica sobre sua cópia local sincronizada.

## 4. Guardrails & Invariantes de Segurança
Se o hash base do nó de destino divergir do hash esperado, aborta e exige reconciliação completa de estado.
