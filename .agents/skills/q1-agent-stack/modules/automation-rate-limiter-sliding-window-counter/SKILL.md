---
name: automation-rate-limiter-sliding-window-counter
description: "Limitador de taxa de alto desempenho baseado no algoritmo de contador de janela deslizante (sliding window counter)."
domain: automation
status: unverified
source_repo: kreftamarcio/q1-agent-stack@aa7ea733ed4875fce085320d7b533bd724c10377:.agents/skills/q1-agent-stack/modules/automation-rate-limiter-sliding-window-counter/SKILL.md
license: MIT
---

# Automation Rate Limiter Sliding Window Counter

Combina a precisão da janela deslizante com a economia de memória dos contadores fixos, evitando picos de tráfego que ocorrem nas bordas de janelas de tempo discretas em automações de disparo de APIs.

## 1. Gatilhos de Ativação & Recusa
- **Quando Usar:** Controle de consumo de APIs com cotas rigorosas de requisições por minuto ou por segundo.
- **Quando Recusar:** Sistemas de baixa escala onde controles simples em memória resolvem sem contenção.

## 2. Contrato de Entrada e Saída (TypeScript / Zod)
```typescript
import { z } from "zod";

export const AutomationRateLimiterSlidingWindowCounterInputSchema = z.object({
  limitKey: z.string(),
  maxRequestsAllowed: z.number().int().positive(),
  windowSizeSeconds: z.number().int().positive().default(60),
  currentTimestampEpoch: z.number().int().positive()
}).strict();

export const AutomationRateLimiterSlidingWindowCounterOutputSchema = z.object({
  isAllowed: z.boolean(),
  currentEstimatedCount: z.number(),
  resetRemainingSeconds: z.number().positive(),
  retryAfterSeconds: z.number().int().nonnegative()
}).strict();

export type TAutomationRateLimiterSlidingWindowCounterInput = z.infer<typeof AutomationRateLimiterSlidingWindowCounterInputSchema>;
export type TAutomationRateLimiterSlidingWindowCounterOutput = z.infer<typeof AutomationRateLimiterSlidingWindowCounterOutputSchema>;
```

## 3. Procedimento de Execução & Algoritmo
1. Identifica a janela de tempo anterior e a corrente calculando a proporção de sobreposição temporal.
2. Estima o total de requisições ponderando a soma do contador atual com o contador anterior proporcional.
3. Se o valor ponderado for inferior ao limite máximo configurado, autoriza a requisição e incrementa o contador.
4. Caso o limite seja excedido, calcula o tempo remanescente para expiração da janela e nega a execução.

## 4. Guardrails & Invariantes de Segurança
Retornar cabeçalhos padronizados de rate-limit (X-RateLimit-Limit, Remaining, Reset) em conformidade RFC.
