---
name: context-streaming-backpressure-throttle
description: "Controle de vazão com backpressure em fluxos de tokens para evitar sobrecarga de memória em clientes consumidores."
domain: context
status: unverified
source_repo: sheenabrantleybfl8f-png/ski@ce3c5c2a386bafedd05ab1500a5a18ed8aed3a18:.agents/skills/q1-agent-stack/modules/context-streaming-backpressure-throttle/SKILL.md
license: MIT
---

# Context Streaming Backpressure Throttle

Regula a velocidade de geração e emissão de tokens de streaming adaptando-se à capacidade de consumo da fila de renderização ou rede do cliente.

## 1. Gatilhos de Ativação & Recusa
- **Quando Usar:** Aplicações de streaming de texto em tempo real, interfaces web reativas e proxies de WebSocket de alta carga.
- **Quando Recusar:** Processamento batch offline assíncrono gravando diretamente em disco.

## 2. Contrato de Entrada e Saída (TypeScript / Zod)
```typescript
import { z } from "zod";

export const ContextStreamingBackpressureThrottleInputSchema = z.object({
  clientBufferWatermarkPercent: z.number().min(0).max(100),
  tokensPerSecondTarget: z.number().positive().default(40)
}).strict();

export const ContextStreamingBackpressureThrottleOutputSchema = z.object({
  isThrottled: z.boolean(),
  enforcedDelayMs: z.number().int().nonnegative(),
  queueHealthStatus: z.enum(["HEALTHY", "DEGRADED", "CRITICAL"])

}).strict();

export type TContextStreamingBackpressureThrottleInput = z.infer<typeof ContextStreamingBackpressureThrottleInputSchema>;
export type TContextStreamingBackpressureThrottleOutput = z.infer<typeof ContextStreamingBackpressureThrottleOutputSchema>;
```

## 3. Procedimento de Execução & Algoritmo
1. Mede a ocupação do buffer de recebimento do cliente (watermark).
2. Se a ocupação exceder a marca d'água alta (80%), calcula o atraso de pausa (delay) compensatório.
3. Pausa momentaneamente a leitura do stream de tokens do motor de inferência.
4. Retoma a vazão normal assim que o buffer do consumidor retornar a níveis seguros (< 50%).

## 4. Guardrails & Invariantes de Segurança
O atraso máximo de throttle não deve exceder 5000ms para evitar estouro de timeout de socket de rede.
