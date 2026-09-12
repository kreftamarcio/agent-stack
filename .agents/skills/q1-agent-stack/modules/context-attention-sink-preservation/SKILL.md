---
name: context-attention-sink-preservation
description: "Preservação explícita de tokens iniciais (attention sinks) em streams de geração longa para estabilização de atenção."
domain: context
status: unverified
source_repo: sheenabrantleybfl8f-png/ski@ce3c5c2a386bafedd05ab1500a5a18ed8aed3a18:.agents/skills/q1-agent-stack/modules/context-attention-sink-preservation/SKILL.md
license: MIT
---

# Context Attention Sink Preservation

Garante que os primeiros 4 a 10 tokens da sequência sejam mantidos permanentemente na janela de atenção para evitar o colapso numérico da camada de softmax.

## 1. Gatilhos de Ativação & Recusa
- **Quando Usar:** Modelos de linguagem operando com janelas infinitas (StreamingLLM) ou sessões de streaming ininterruptas.
- **Quando Recusar:** Gerações curtas de poucas frases onde a janela de contexto nativa não é desafiada.

## 2. Contrato de Entrada e Saída (TypeScript / Zod)
```typescript
import { z } from "zod";

export const ContextAttentionSinkPreservationInputSchema = z.object({
  fullTokenStream: z.array(z.number().int().nonnegative()),
  sinkTokensCount: z.number().int().min(1).max(16).default(4),
  slidingWindowTokensCount: z.number().int().positive().default(4096)
}).strict();

export const ContextAttentionSinkPreservationOutputSchema = z.object({
  stabilizedTokenStream: z.array(z.number().int().nonnegative()),
  sinkTokensPreserved: z.array(z.number().int().nonnegative()),
  perplexitySpikePrevented: z.boolean()
}).strict();

export type TContextAttentionSinkPreservationInput = z.infer<typeof ContextAttentionSinkPreservationInputSchema>;
export type TContextAttentionSinkPreservationOutput = z.infer<typeof ContextAttentionSinkPreservationOutputSchema>;
```

## 3. Procedimento de Execução & Algoritmo
1. Identifica os tokens iniciais de ancoragem da sequência (attention sinks).
2. Congela as posições e tensores de chave-valor (KV) correspondentes a esses tokens iniciais.
3. Aplica a janela deslizante de atenção apenas sobre os tokens intermediários e recentes.
4. Combina os sinks com a janela recente montando a sequência de entrada estável.

## 4. Guardrails & Invariantes de Segurança
Proibido podar ou sobrescrever os tokens de atenção iniciais sob pena de degradação imediata da perplexidade.
