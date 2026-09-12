---
name: quality-distributed-tracing-context-propagation-checker
description: "Verificação da propagação correta de cabeçalhos de rastreamento distribuído (W3C Trace Context / OpenTelemetry)."
domain: quality
status: unverified
source_repo: sheenabrantleybfl8f-png/ski@01bf1d9429af47e19301926412b9672b1ba8a751:.agents/skills/q1-agent-stack/modules/quality-distributed-tracing-context-propagation-checker/SKILL.md
license: MIT
---

# Quality Distributed Tracing Context Propagation Checker

Audita se identificadores de rastreamento (traceparent, tracestate) são propagados de forma contínua através de limites de processo, filas de mensagens e clientes HTTP sem quebra de contexto.

## 1. Gatilhos de Ativação & Recusa
- **Quando Usar:** Arquiteturas de microsserviços, pipelines de eventos orientados a mensageria e gateways de API.
- **Quando Recusar:** Aplicações de processo único sem comunicação remota.

## 2. Contrato de Entrada e Saída (TypeScript / Zod)
```typescript
import { z } from "zod";

export const QualityDistributedTracingContextPropagationCheckerInputSchema = z.object({
  incomingTraceparent: z.string(),
  interceptedOutboundHeaders: z.record(z.string())
}).strict();

export const QualityDistributedTracingContextPropagationCheckerOutputSchema = z.object({
  traceContextPropagated: z.boolean(),
  traceIdMatched: z.boolean(),
  spanIdRegenerated: z.boolean(),
  propagationError: z.string().optional()
}).strict();

export type TQualityDistributedTracingContextPropagationCheckerInput = z.infer<typeof QualityDistributedTracingContextPropagationCheckerInputSchema>;
export type TQualityDistributedTracingContextPropagationCheckerOutput = z.infer<typeof QualityDistributedTracingContextPropagationCheckerOutputSchema>;
```

## 3. Procedimento de Execução & Algoritmo
1. Injeta um cabeçalho de traceparent válido na requisição de entrada do serviço.
2. Monitora as chamadas de saída realizadas pelo serviço durante o processamento da tarefa.
3. Valida se o trace_id foi mantido inalterado garantindo a continuidade do rastreamento distribuído.
4. Verifica se um novo span_id foi gerado para representar o nó filho de execução.

## 4. Guardrails & Invariantes de Segurança
Proibir que serviços suprimam ou recriem o trace_id raiz recebido em chamadas internas.
