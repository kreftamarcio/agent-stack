---
name: distributed-crdt-pn-counter
description: "Contador distribuído convergente positivo-negativo sem conflitos (CRDT PN-Counter) para contagens atômicas livres de coordenação central."
domain: distributed
status: unverified
source_repo: sheenabrantleybfl8f-png/ski@0496f69a32d5e7500f4ab969569cdf95fbc4e4af:.agents/skills/q1-agent-stack/modules/distributed-crdt-pn-counter/SKILL.md
license: MIT
---

# Distributed Crdt Pn Counter

Dois vetores G-Counter (um para incrementos P e outro para decrementos N) que convergem monotonicamente via operação join/merge.

## 1. Gatilhos de Ativação & Recusa
- **Quando Usar:** Contadores de likes, visualizações, estoques e métricas distribuídas em múltiplas regiões sem bloqueio.
- **Quando Recusar:** Casos onde o valor do contador não pode ficar temporariamente negativo devido a latência de sincronização.

## 2. Contrato de Entrada e Saída (TypeScript / Zod)
```typescript
import { z } from "zod";

export const DistributedCrdtPnCounterInputSchema = z.object({
  nodeId: z.string(),
  localP: z.record(z.number().int().nonnegative()),
  localN: z.record(z.number().int().nonnegative()),
  incomingP: z.record(z.number().int().nonnegative()),
  incomingN: z.record(z.number().int().nonnegative())
}).strict();

export const DistributedCrdtPnCounterOutputSchema = z.object({
  mergedValue: z.number().int(),
  mergedP: z.record(z.number().int().nonnegative()),
  mergedN: z.record(z.number().int().nonnegative())
}).strict();

export type TDistributedCrdtPnCounterInput = z.infer<typeof DistributedCrdtPnCounterInputSchema>;
export type TDistributedCrdtPnCounterOutput = z.infer<typeof DistributedCrdtPnCounterOutputSchema>;
```

## 3. Procedimento de Execução & Algoritmo
1. No incremento local: soma no vetor local P[nodeId] += delta.
2. No decremento local: soma no vetor local N[nodeId] += delta.
3. Na sincronização (merge): calcula ponto a ponto mergedP[k] = max(localP[k], incomingP[k]) e mergedN[k] = max(localN[k], incomingN[k]).
4. Computa o valor escalar total: valor = sum(mergedP) - sum(mergedN).

## 4. Guardrails & Invariantes de Segurança
A operação de merge é comutativa, associativa e idempotente (semi-reticulado superior).
