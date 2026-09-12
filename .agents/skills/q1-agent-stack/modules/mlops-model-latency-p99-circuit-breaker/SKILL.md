---
name: mlops-model-latency-p99-circuit-breaker
description: "Circuit breaker de latência P99 com interceptação de requisições lentas e acionamento de réplicas redundantes."
domain: mlops
status: unverified
source_repo: sheenabrantleybfl8f-png/ski@1b359a22266ee4cbd73ae6c7d288d726b172d417:.agents/skills/q1-agent-stack/modules/mlops-model-latency-p99-circuit-breaker/SKILL.md
license: MIT
---

# Mlops Model Latency P99 Circuit Breaker

Calcula a latência no percentil 99 em janela móvel de 60 segundos e abre o circuito se o tempo de resposta degradar de forma anômala.

## 1. Gatilhos de Ativação & Recusa
- **Quando Usar:** SLA de missão crítica onde atrasos de cauda comprometem o ecossistema de microserviços clientes.
- **Quando Recusar:** Processamentos de batch em lote sem exigência de tempo real.

## 2. Contrato de Entrada e Saída (TypeScript / Zod)
```typescript
import { z } from "zod";

export const MlopsModelLatencyP99CircuitBreakerInputSchema = z.object({
  observedLatenciesMs: z.array(z.number().positive()).min(20),
  slaThresholdP99Ms: z.number().int().positive().default(500)
}).strict();

export const MlopsModelLatencyP99CircuitBreakerOutputSchema = z.object({
  currentP99Ms: z.number().positive(),
  circuitState: z.enum(["CLOSED", "OPEN", "HALF_OPEN"]),
  shouldThrottleTraffic: z.boolean()
}).strict();

export type TMlopsModelLatencyP99CircuitBreakerInput = z.infer<typeof MlopsModelLatencyP99CircuitBreakerInputSchema>;
export type TMlopsModelLatencyP99CircuitBreakerOutput = z.infer<typeof MlopsModelLatencyP99CircuitBreakerOutputSchema>;
```

## 3. Procedimento de Execução & Algoritmo
1. Ordena a lista de latências observadas na janela móvel.
2. Computa o percentil 99 exato da amostra.
3. Se o P99 exceder o SLA de latência, abre o circuito e redireciona tráfego excedente para nós de reserva.
4. Retorna a estado normal quando a média P99 estabilizar.

## 4. Guardrails & Invariantes de Segurança
Ao abrir o circuito, o gateway deve retornar resposta de fallback ou erro 503 com cabeçalho Retry-After claro.
