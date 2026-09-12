---
name: distributed-backpressure-reactive-streams
description: "Controle de fluxo reativo e backpressure dinâmico com buffers circulares limitados seguindo a especificação Reactive Streams."
domain: distributed
status: unverified
source_repo: sheenabrantleybfl8f-png/ski@0496f69a32d5e7500f4ab969569cdf95fbc4e4af:.agents/skills/q1-agent-stack/modules/distributed-backpressure-reactive-streams/SKILL.md
license: MIT
---

# Distributed Backpressure Reactive Streams

Permite que consumidores lentos sinalizem sua capacidade aos produtores rápidos, evitando estouro de memória (OOM).

## 1. Gatilhos de Ativação & Recusa
- **Quando Usar:** Processamento de fluxos de eventos em alta velocidade onde o consumidor possui restrição de taxa (DB writes, I/O).
- **Quando Recusar:** Processamento de pacotes UDP onde descarte silencioso em excesso de vazão é o comportamento esperado.

## 2. Contrato de Entrada e Saída (TypeScript / Zod)
```typescript
import { z } from "zod";

export const DistributedBackpressureReactiveStreamsInputSchema = z.object({
  bufferCapacity: z.number().int().positive().default(1000),
  consumerDemand: z.number().int().nonnegative(),
  incomingRatePerSec: z.number().positive()
}).strict();

export const DistributedBackpressureReactiveStreamsOutputSchema = z.object({
  action: z.enum(["EMIT", "BUFFER", "THROTTLE_PRODUCER", "DROP_OLDEST"]),
  currentBufferFillPercent: z.number().min(0).max(100),
  emittedCount: z.number().int().nonnegative()
}).strict();

export type TDistributedBackpressureReactiveStreamsInput = z.infer<typeof DistributedBackpressureReactiveStreamsInputSchema>;
export type TDistributedBackpressureReactiveStreamsOutput = z.infer<typeof DistributedBackpressureReactiveStreamsOutputSchema>;
```

## 3. Procedimento de Execução & Algoritmo
1. Consumidor emite sinal de demanda requisitando n elementos (request(n)).
2. Produtor emite até n elementos diretamente.
3. Se a taxa de produção exceder n, enfileira no buffer circular até bufferCapacity.
4. Ao atingir threshold de saturação (ex: 80% de buffer), aciona throttle forçando o produtor a suspender emissão.

## 4. Guardrails & Invariantes de Segurança
Nunca permitir buffer irrestrito em memória sem estratégia explícita de descarte ou estrangulamento.
