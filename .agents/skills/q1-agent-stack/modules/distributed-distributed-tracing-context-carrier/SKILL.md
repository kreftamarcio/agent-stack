---
name: distributed-distributed-tracing-context-carrier
description: "Injeção, extração e propagação de contexto de rastreamento distribuído (W3C Trace Context / B3) através de barreiras assíncronas e chamadas RPC."
domain: distributed
status: unverified
source_repo: sheenabrantleybfl8f-png/ski@0496f69a32d5e7500f4ab969569cdf95fbc4e4af:.agents/skills/q1-agent-stack/modules/distributed-distributed-tracing-context-carrier/SKILL.md
license: MIT
---

# Distributed Distributed Tracing Context Carrier

Preserva a correlação causal entre serviços gerando e propagando TraceId, SpanId e TraceFlags transparentemente.

## 1. Gatilhos de Ativação & Recusa
- **Quando Usar:** Observabilidade e rastreabilidade de ponta a ponta em malhas de microserviços e pipelines de mensagens.
- **Quando Recusar:** Serviços monolíticos fechados onde chamadas são in-process sem limites de rede.

## 2. Contrato de Entrada e Saída (TypeScript / Zod)
```typescript
import { z } from "zod";

export const DistributedDistributedTracingContextCarrierInputSchema = z.object({
  headers: z.record(z.string()),
  operationName: z.string(),
  carrierType: z.enum(["HTTP_HEADER", "METADATA_GRPC", "MESSAGE_HEADER"])
}).strict();

export const DistributedDistributedTracingContextCarrierOutputSchema = z.object({
  traceId: z.string().regex(/^[0-9a-f]{32}$/),
  spanId: z.string().regex(/^[0-9a-f]{16}$/),
  parentSpanId: z.string().regex(/^[0-9a-f]{16}$/).nullable(),
  isSampled: z.boolean()
}).strict();

export type TDistributedDistributedTracingContextCarrierInput = z.infer<typeof DistributedDistributedTracingContextCarrierInputSchema>;
export type TDistributedDistributedTracingContextCarrierOutput = z.infer<typeof DistributedDistributedTracingContextCarrierOutputSchema>;
```

## 3. Procedimento de Execução & Algoritmo
1. Extrai cabeçalhos de contexto ('traceparent', 'tracestate' ou 'x-b3-traceid').
2. Se traceId existir e for válido, extrai e adota como contexto pai.
3. Se não existir, gera novo TraceId criptográfico de 16 bytes (32 caracteres hexadecimais).
4. Gera novo SpanId de 8 bytes para a operação atual.
5. Injeta os cabeçalhos formatados nas requisições emitidas a jusante.

## 4. Guardrails & Invariantes de Segurança
TraceId deve ser imutável ao longo de toda a jornada da requisição.
