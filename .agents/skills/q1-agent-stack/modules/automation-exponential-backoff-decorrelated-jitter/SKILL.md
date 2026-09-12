---
name: automation-exponential-backoff-decorrelated-jitter
description: "Algoritmo de cálculo de retentativas com recuo exponencial e jitter descorrelacionado para evitar sincronismo de falhas."
domain: automation
status: unverified
source_repo: kreftamarcio/q1-agent-stack@aa7ea733ed4875fce085320d7b533bd724c10377:.agents/skills/q1-agent-stack/modules/automation-exponential-backoff-decorrelated-jitter/SKILL.md
license: MIT
---

# Automation Exponential Backoff Decorrelated Jitter

Implementa o algoritmo de Fuller et al. para cálculo dinâmico de tempo de espera entre retentativas de operações distribuídas, minimizando o tempo total de conclusão e dispersando as colisões de requisição.

## 1. Gatilhos de Ativação & Recusa
- **Quando Usar:** Chamadas de rede a serviços de terceiros propensos a lentidão ou erros 429/503.
- **Quando Recusar:** Erros em conexões locais com tempo de latência determinístico e garantido.

## 2. Contrato de Entrada e Saída (TypeScript / Zod)
```typescript
import { z } from "zod";

export const AutomationExponentialBackoffDecorrelatedJitterInputSchema = z.object({
  attemptNumber: z.number().int().positive(),
  baseDelayMs: z.number().positive().default(100),
  maxDelayMs: z.number().positive().default(30000),
  previousSleepMs: z.number().nonnegative().default(0)
}).strict();

export const AutomationExponentialBackoffDecorrelatedJitterOutputSchema = z.object({
  sleepDurationMs: z.number().positive(),
  isMaxCapApplied: z.boolean(),
  cumulativeWaitEstimateMs: z.number().positive()
}).strict();

export type TAutomationExponentialBackoffDecorrelatedJitterInput = z.infer<typeof AutomationExponentialBackoffDecorrelatedJitterInputSchema>;
export type TAutomationExponentialBackoffDecorrelatedJitterOutput = z.infer<typeof AutomationExponentialBackoffDecorrelatedJitterOutputSchema>;
```

## 3. Procedimento de Execução & Algoritmo
1. Recebe o índice da tentativa e o atraso aplicado na iteração imediatamente anterior.
2. Calcula o novo intervalo amostrando aleatoriamente entre o delay base e três vezes o delay anterior.
3. Aplica teto estrito (maxDelayMs) assegurando que o tempo de espera não ultrapasse o limite.
4. Devolve o valor em milissegundos para uso direto em timers assíncronos não-bloqueantes.

## 4. Guardrails & Invariantes de Segurança
Nunca permitir que o sleep calculado seja inferior ao baseDelayMs definido na política.
