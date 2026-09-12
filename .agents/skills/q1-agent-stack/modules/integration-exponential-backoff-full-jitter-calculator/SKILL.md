---
name: integration-exponential-backoff-full-jitter-calculator
description: "Cálculo determinístico de intervalos de retentativa com recuo exponencial e ruído aleatório total (full jitter)."
domain: integration
status: unverified
source_repo: sheenabrantleybfl8f-png/ski@d2a5c2ad5635787568f419a5eac0d6ddc1995f2b:.agents/skills/q1-agent-stack/modules/integration-exponential-backoff-full-jitter-calculator/SKILL.md
license: MIT
---

# Integration Exponential Backoff Full Jitter Calculator

Aplica a fórmula de decorrelação de tráfego de retentativa prevenindo tempestades de sincronização em sistemas distribuídos (thundering herd problem) através de dispersão estocástica entre zero e o teto exponencial.

## 1. Gatilhos de Ativação & Recusa
- **Quando Usar:** Clientes HTTP de alta concorrência acessando serviços com limites de taxa ou durante recuperação de panes em serviços centrais.
- **Quando Recusar:** Chamadas de baixa latência em que retentativas imediatas sejam estritamente exigidas com timeout inferior a 100ms.

## 2. Contrato de Entrada e Saída (TypeScript / Zod)
```typescript
import { z } from "zod";

export const IntegrationExponentialBackoffFullJitterCalculatorInputSchema = z.object({
  attemptIndex: z.number().int().nonnegative(),
  baseIntervalMs: z.number().int().positive().default(500),
  maximumIntervalMs: z.number().int().positive().default(30000),
  jitterEntropyFactor: z.number().min(0).max(1).default(0.5)
}).strict();

export const IntegrationExponentialBackoffFullJitterCalculatorOutputSchema = z.object({
  calculatedDelayMs: z.number().int().nonnegative(),
  exponentialCeilingMs: z.number().int().positive(),
  isMaxCapReached: z.boolean()
}).strict();

export type TIntegrationExponentialBackoffFullJitterCalculatorInput = z.infer<typeof IntegrationExponentialBackoffFullJitterCalculatorInputSchema>;
export type TIntegrationExponentialBackoffFullJitterCalculatorOutput = z.infer<typeof IntegrationExponentialBackoffFullJitterCalculatorOutputSchema>;
```

## 3. Procedimento de Execução & Algoritmo
1. Computa o teto exponencial da tentativa multiplicando o intervalo base por 2 elevado ao índice da tentativa.
2. Aplica o limite superior absoluto (maximumIntervalMs) evitando intervalos impraticáveis.
3. Aplica o algoritmo de full jitter multiplicando o teto pelo fator estocástico de dispersão.
4. Retorna o atraso inteiro recomendado em milissegundos para o agendador de retentativa.

## 4. Guardrails & Invariantes de Segurança
Nunca permitir que o delay calculado ultrapasse o timeout total da requisição cliente para evitar vazamento de threads.
