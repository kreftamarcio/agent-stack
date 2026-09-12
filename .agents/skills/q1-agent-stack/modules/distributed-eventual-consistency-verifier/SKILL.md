---
name: distributed-eventual-consistency-verifier
description: "Verificador determinístico de consistência eventual e auditor de divergência entre réplicas heterogêneas com reconciliação assíncrona."
domain: distributed
status: unverified
source_repo: sheenabrantleybfl8f-png/ski@0496f69a32d5e7500f4ab969569cdf95fbc4e4af:.agents/skills/q1-agent-stack/modules/distributed-eventual-consistency-verifier/SKILL.md
license: MIT
---

# Distributed Eventual Consistency Verifier

Valida se dados replicados assincronamente convergem para o mesmo estado dentro de um SLA de tempo tolerável.

## 1. Gatilhos de Ativação & Recusa
- **Quando Usar:** Auditorias de integridade contínua em bancos de dados distribuídos com replicação assíncrona.
- **Quando Recusar:** Sistemas de escrita com consistência síncrona imediata onde divergência é erro fatal em tempo real.

## 2. Contrato de Entrada e Saída (TypeScript / Zod)
```typescript
import { z } from "zod";

export const DistributedEventualConsistencyVerifierInputSchema = z.object({
  targetKey: z.string(),
  replicaEndpoints: z.array(z.string().url()).min(2),
  maxAllowedLagMs: z.number().int().positive().default(5000)
}).strict();

export const DistributedEventualConsistencyVerifierOutputSchema = z.object({
  isConverged: z.boolean(),
  maxObservedLagMs: z.number().nonnegative(),
  divergentReplicas: z.array(z.string())
}).strict();

export type TDistributedEventualConsistencyVerifierInput = z.infer<typeof DistributedEventualConsistencyVerifierInputSchema>;
export type TDistributedEventualConsistencyVerifierOutput = z.infer<typeof DistributedEventualConsistencyVerifierOutputSchema>;
```

## 3. Procedimento de Execução & Algoritmo
1. Dispara consultas paralelas a todas as réplicas lendo o payload e metadados de versão/timestamp.
2. Computa o hash SHA-256 do conteúdo retornado por cada nó.
3. Se todos os hashes coincidirem, atesta isConverged=true.
4. Se houver discrepância, monitora até maxAllowedLagMs.
5. Se persistir além do SLA, emite alerta de violação de consistência eventual com identificação dos nós defasados.

## 4. Guardrails & Invariantes de Segurança
O verificador opera em modo read-only e nunca deve realizar mutações ou escritas forçadas.
