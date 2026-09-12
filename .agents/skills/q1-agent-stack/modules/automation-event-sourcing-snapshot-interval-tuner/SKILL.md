---
name: automation-event-sourcing-snapshot-interval-tuner
description: "Ajustador dinâmico de intervalo de snapshots para agregados orientados a eventos (event sourcing)."
domain: automation
status: unverified
source_repo: kreftamarcio/q1-agent-stack@aa7ea733ed4875fce085320d7b533bd724c10377:.agents/skills/q1-agent-stack/modules/automation-event-sourcing-snapshot-interval-tuner/SKILL.md
license: MIT
---

# Automation Event Sourcing Snapshot Interval Tuner

Analisa a quantidade de eventos não-compactados de um agregado e o tempo necessário para sua reidratação, disparando a geração de um snapshot condensado para manter o tempo de carregamento constante.

## 1. Gatilhos de Ativação & Recusa
- **Quando Usar:** Entidades com histórico de milhares de eventos acumulados em arquiteturas Event Sourcing.
- **Quando Recusar:** Entidades com ciclo de vida curto e menos de 50 eventos ao longo de toda a sua existência.

## 2. Contrato de Entrada e Saída (TypeScript / Zod)
```typescript
import { z } from "zod";

export const AutomationEventSourcingSnapshotIntervalTunerInputSchema = z.object({
  uncompactedEventsCount: z.number().int().nonnegative(),
  averageReplayTimeMs: z.number().positive(),
  maxEventsBeforeSnapshot: z.number().int().positive().default(100),
  maxReplayThresholdMs: z.number().positive().default(200)
}).strict();

export const AutomationEventSourcingSnapshotIntervalTunerOutputSchema = z.object({
  shouldCreateSnapshotNow: z.boolean(),
  recommendedIntervalAdjustment: z.number().int(),
  currentAggregatorHealth: z.enum(['OPTIMAL', 'DEGRADED', 'ACTION_REQUIRED'])
}).strict();

export type TAutomationEventSourcingSnapshotIntervalTunerInput = z.infer<typeof AutomationEventSourcingSnapshotIntervalTunerInputSchema>;
export type TAutomationEventSourcingSnapshotIntervalTunerOutput = z.infer<typeof AutomationEventSourcingSnapshotIntervalTunerOutputSchema>;
```

## 3. Procedimento de Execução & Algoritmo
1. Inspeciona a quantidade de eventos persistidos no stream desde o último snapshot gravado.
2. Mede o tempo médio de reidratação da entidade a partir do stream de eventos completo.
3. Se o número de eventos ou o tempo de replay excederem os limiares configurados, sinaliza a criação de snapshot.
4. Ajusta o intervalo futuro de snapshots caso a taxa de mutação da entidade tenha aumentado.

## 4. Guardrails & Invariantes de Segurança
Garantir que a gravação do snapshot ocorra de forma assíncrona sem bloquear comandos de escrita.
