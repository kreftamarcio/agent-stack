---
name: distributed-event-sourcing-snapshotter
description: "Geração periódica de snapshots comprimidos de agregados de domínio em event stores para acelerar a recuperação e limitar o replay de eventos."
domain: distributed
status: unverified
source_repo: sheenabrantleybfl8f-png/ski@0496f69a32d5e7500f4ab969569cdf95fbc4e4af:.agents/skills/q1-agent-stack/modules/distributed-event-sourcing-snapshotter/SKILL.md
license: MIT
---

# Distributed Event Sourcing Snapshotter

Compacta o estado cumulativo de milhares de eventos históricos em uma imagem instantânea atômica com versão de offset indexada.

## 1. Gatilhos de Ativação & Recusa
- **Quando Usar:** Sistemas de Event Sourcing com agregados de ciclo de vida longo contendo centenas ou milhares de eventos.
- **Quando Recusar:** Entidades efêmeras que acumulam menos de 20 eventos durante toda a sua existência.

## 2. Contrato de Entrada e Saída (TypeScript / Zod)
```typescript
import { z } from "zod";

export const DistributedEventSourcingSnapshotterInputSchema = z.object({
  aggregateId: z.string(),
  snapshotFrequency: z.number().int().min(50).default(100),
  currentVersion: z.number().int().positive(),
  statePayload: z.record(z.any())
}).strict();

export const DistributedEventSourcingSnapshotterOutputSchema = z.object({
  snapshotCreated: z.boolean(),
  snapshotVersion: z.number().int().positive(),
  bytesSavedPercent: z.number().min(0).max(100)
}).strict();

export type TDistributedEventSourcingSnapshotterInput = z.infer<typeof DistributedEventSourcingSnapshotterInputSchema>;
export type TDistributedEventSourcingSnapshotterOutput = z.infer<typeof DistributedEventSourcingSnapshotterOutputSchema>;
```

## 3. Procedimento de Execução & Algoritmo
1. Verifica se currentVersion % snapshotFrequency == 0.
2. Se verdadeiro, serializa o estado acumulado do agregado em formato binário comprimido.
3. Persiste o snapshot com o timestamp e número de versão atômico.
4. Ao recarregar o agregado, carrega o último snapshot e efetua replay apenas dos eventos com versão > snapshotVersion.

## 4. Guardrails & Invariantes de Segurança
O snapshot é uma otimização de leitura; os eventos brutos no event store NUNCA devem ser excluídos.
