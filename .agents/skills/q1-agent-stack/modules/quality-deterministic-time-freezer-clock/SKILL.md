---
name: quality-deterministic-time-freezer-clock
description: "Controle e congelamento determinístico de relógios temporais em testes assíncronos de concorrência e agendamento."
domain: quality
status: unverified
source_repo: kreftamarcio/q1-agent-stack@01bf1d9429af47e19301926412b9672b1ba8a751:.agents/skills/q1-agent-stack/modules/quality-deterministic-time-freezer-clock/SKILL.md
license: MIT
---

# Quality Deterministic Time Freezer Clock

Substitui provedores de tempo nativos por relógio virtual determinístico que avança sob comando explícito, eliminando sleeps reais e prevenindo condições de corrida temporais.

## 1. Gatilhos de Ativação & Recusa
- **Quando Usar:** Testes de tarefas agendadas (cron), janelas de expiração de token, expiração de cache e limitação de taxa baseada em tempo.
- **Quando Recusar:** Testes de integração de baixo nível com hardware ou sockets que dependem de temporizadores do kernel.

## 2. Contrato de Entrada e Saída (TypeScript / Zod)
```typescript
import { z } from "zod";

export const QualityDeterministicTimeFreezerClockInputSchema = z.object({
  initialTimestampIso: z.string().datetime(),
  advanceStepMs: z.number().int().positive()
}).strict();

export const QualityDeterministicTimeFreezerClockOutputSchema = z.object({
  virtualTimeIso: z.string().datetime(),
  scheduledCallbacksTriggered: z.number().int().nonnegative(),
  activeTimersRemaining: z.number().int().nonnegative()
}).strict();

export type TQualityDeterministicTimeFreezerClockInput = z.infer<typeof QualityDeterministicTimeFreezerClockInputSchema>;
export type TQualityDeterministicTimeFreezerClockOutput = z.infer<typeof QualityDeterministicTimeFreezerClockOutputSchema>;
```

## 3. Procedimento de Execução & Algoritmo
1. Congela o relógio global na data e hora especificadas interceptando chamadas nativas de tempo.
2. Registra os timers e timeouts agendados em uma fila de prioridade ordenada por expiração.
3. Avança o tempo virtual passo a passo disparando os callbacks com ordem garantida.
4. Restaura o relógio real ao término da execução garantindo isolamento total do teste.

## 4. Guardrails & Invariantes de Segurança
Garantir a limpeza obrigatória do relógio virtual em blocos teardown prevenindo vazamento de estado para outros testes.
