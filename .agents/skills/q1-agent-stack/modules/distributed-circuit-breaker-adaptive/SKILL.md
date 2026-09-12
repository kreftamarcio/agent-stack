---
name: distributed-circuit-breaker-adaptive
description: "Circuit breaker adaptativo com cálculo de janela deslizante de taxa de erro e transição ponderada entre estados Closed, Open e Half-Open."
domain: distributed
status: unverified
source_repo: kreftamarcio/q1-agent-stack@0496f69a32d5e7500f4ab969569cdf95fbc4e4af:.agents/skills/q1-agent-stack/modules/distributed-circuit-breaker-adaptive/SKILL.md
license: MIT
---

# Distributed Circuit Breaker Adaptive

Protege serviços a jusante de tempestades de requisições quando estão degradados, com recuperação progressiva por amostragem.

## 1. Gatilhos de Ativação & Recusa
- **Quando Usar:** Chamadas remotas via HTTP/gRPC entre microserviços sujeitas a saturação e falhas em cascata.
- **Quando Recusar:** Chamadas locais in-memory ou bancos de dados com pooling de conexões dedicado que já rejeita conexões.

## 2. Contrato de Entrada e Saída (TypeScript / Zod)
```typescript
import { z } from "zod";

export const DistributedCircuitBreakerAdaptiveInputSchema = z.object({
  serviceName: z.string(),
  failureRateThreshold: z.number().min(0.01).max(1.0).default(0.5),
  slidingWindowSize: z.number().int().min(10).default(50),
  recoveryTimeMs: z.number().int().min(1000).default(10000)
}).strict();

export const DistributedCircuitBreakerAdaptiveOutputSchema = z.object({
  state: z.enum(["CLOSED", "OPEN", "HALF_OPEN"]),
  currentFailureRate: z.number(),
  canPass: z.boolean()
}).strict();

export type TDistributedCircuitBreakerAdaptiveInput = z.infer<typeof DistributedCircuitBreakerAdaptiveInputSchema>;
export type TDistributedCircuitBreakerAdaptiveOutput = z.infer<typeof DistributedCircuitBreakerAdaptiveOutputSchema>;
```

## 3. Procedimento de Execução & Algoritmo
1. Registra sucessos e falhas em anel de amostragem de tamanho fixo.
2. Se a taxa de erro na janela exceder failureRateThreshold, transita para 'OPEN' e bloqueia chamadas.
3. Após recoveryTimeMs em 'OPEN', transita para 'HALF_OPEN' permitindo volume canary reduzido.
4. Se os testes canary passarem, retorna a 'CLOSED'; caso contrário, reabre o circuito.

## 4. Guardrails & Invariantes de Segurança
Falhas durante 'HALF_OPEN' reabrem o circuito imediatamente sem tolerância de janela.
