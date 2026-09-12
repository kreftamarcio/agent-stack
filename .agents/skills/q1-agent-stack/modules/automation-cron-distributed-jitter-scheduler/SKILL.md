---
name: automation-cron-distributed-jitter-scheduler
description: "Agendador distribuído de tarefas recorrentes com injeção de jitter para evitar o efeito manada (thundering herd)."
domain: automation
status: unverified
source_repo: kreftamarcio/q1-agent-stack@aa7ea733ed4875fce085320d7b533bd724c10377:.agents/skills/q1-agent-stack/modules/automation-cron-distributed-jitter-scheduler/SKILL.md
license: MIT
---

# Automation Cron Distributed Jitter Scheduler

Calcula offsets de dispersão pseudoaleatórios criptograficamente estáveis para horários de disparo de cron jobs sincronizados em múltiplos servidores, nivelando o consumo de CPU e conexões ao banco de dados.

## 1. Gatilhos de Ativação & Recusa
- **Quando Usar:** Agendamento de tarefas pesadas em lote (faturamento, relatórios noturnos, sincronização de dados).
- **Quando Recusar:** Ações acionadas por eventos em tempo real que exigem latência sub-segundo.

## 2. Contrato de Entrada e Saída (TypeScript / Zod)
```typescript
import { z } from "zod";

export const AutomationCronDistributedJitterSchedulerInputSchema = z.object({
  cronPattern: z.string(),
  baseIntervalMinutes: z.number().int().positive(),
  maxJitterSeconds: z.number().int().positive().default(120),
  nodeIdentity: z.string()
}).strict();

export const AutomationCronDistributedJitterSchedulerOutputSchema = z.object({
  scheduledExecutionTimestamp: z.string(),
  computedJitterSeconds: z.number().int(),
  deterministicExecutionWave: z.number().int().positive()
}).strict();

export type TAutomationCronDistributedJitterSchedulerInput = z.infer<typeof AutomationCronDistributedJitterSchedulerInputSchema>;
export type TAutomationCronDistributedJitterSchedulerOutput = z.infer<typeof AutomationCronDistributedJitterSchedulerOutputSchema>;
```

## 3. Procedimento de Execução & Algoritmo
1. Analisa a expressão cron determinando a próxima ocorrência nominal do evento.
2. Gera um hash CSPRNG combinando o ID do nó com a timestamp nominal do agendamento.
3. Mapeia o hash em um deslocamento temporal positivo dentro do limite estrito de jitter.
4. Registra o agendamento no relógio de disparo do worker e emite o timestamp compensado.

## 4. Guardrails & Invariantes de Segurança
O jitter máximo nunca deve exceder 50% do intervalo total entre duas execuções sucessivas do cron.
