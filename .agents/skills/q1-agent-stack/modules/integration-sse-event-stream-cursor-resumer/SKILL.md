---
name: integration-sse-event-stream-cursor-resumer
description: "Consumo resiliente de fluxo Server-Sent Events com retomada exata pelo cursor Last-Event-ID sem perda ou duplicação."
domain: integration
status: unverified
source_repo: sheenabrantleybfl8f-png/ski@d2a5c2ad5635787568f419a5eac0d6ddc1995f2b:.agents/skills/q1-agent-stack/modules/integration-sse-event-stream-cursor-resumer/SKILL.md
license: MIT
---

# Integration Sse Event Stream Cursor Resumer

Gerencia o ciclo de vida de conexões de streaming SSE unidirecionais, persistindo o identificador do último evento processado com sucesso para envio automático no cabeçalho Last-Event-ID durante reconexões.

## 1. Gatilhos de Ativação & Recusa
- **Quando Usar:** Feeds de telemetria em tempo real, streaming de tokens de inteligência artificial generativa e alertas operacionais.
- **Quando Recusar:** Comunicação full-duplex de alta frequência que requeira envio bidirecional de mensagens no mesmo canal.

## 2. Contrato de Entrada e Saída (TypeScript / Zod)
```typescript
import { z } from "zod";

export const IntegrationSseEventStreamCursorResumerInputSchema = z.object({
  streamEndpointUrl: z.string().url(),
  lastProcessedEventId: z.string().optional(),
  maxReconnectAttempts: z.number().int().positive().default(5)
}).strict();

export const IntegrationSseEventStreamCursorResumerOutputSchema = z.object({
  resumedFromId: z.string().optional(),
  eventsBufferedCount: z.number().int().nonnegative(),
  connectionState: z.enum(['CONNECTED', 'DISCONNECTED', 'EXHAUSTED'])
}).strict();

export type TIntegrationSseEventStreamCursorResumerInput = z.infer<typeof IntegrationSseEventStreamCursorResumerInputSchema>;
export type TIntegrationSseEventStreamCursorResumerOutput = z.infer<typeof IntegrationSseEventStreamCursorResumerOutputSchema>;
```

## 3. Procedimento de Execução & Algoritmo
1. Inicia conexão HTTP informando o cabeçalho Last-Event-ID caso um cursor anterior tenha sido salvo.
2. Realiza o parsing do fluxo de texto linha a linha separando campos event, id e data.
3. Atualiza atomicamente o cursor local a cada mensagem confirmada pelos tratadores de negócio.
4. Em caso de queda do canal, ativa temporizador com backoff reiniciando o fluxo a partir do último cursor auditado.

## 4. Guardrails & Invariantes de Segurança
Não processar eventos duplicados que eventualmente cheguem com ID igual ou anterior ao último registrado no cursor.
