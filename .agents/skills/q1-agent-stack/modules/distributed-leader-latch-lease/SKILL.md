---
name: distributed-leader-latch-lease
description: "Coordenação de instância ativa única (Leader Latch / Leader Election) com failover instantâneo e heartbeat constante via lease centralizado."
domain: distributed
status: unverified
source_repo: sheenabrantleybfl8f-png/ski@0496f69a32d5e7500f4ab969569cdf95fbc4e4af:.agents/skills/q1-agent-stack/modules/distributed-leader-latch-lease/SKILL.md
license: MIT
---

# Distributed Leader Latch Lease

Assegura que exatamente um nó execute tarefas de liderança singleton (como agendadores e cron jobs) sem duplicação.

## 1. Gatilhos de Ativação & Recusa
- **Quando Usar:** Execução de cron jobs distribuídos e workers singleton que não podem rodar concorrentemente.
- **Quando Recusar:** Cargas de trabalho que escalam horizontalmente em paralelo (consumidores de fila stateless).

## 2. Contrato de Entrada e Saída (TypeScript / Zod)
```typescript
import { z } from "zod";

export const DistributedLeaderLatchLeaseInputSchema = z.object({
  latchPath: z.string(),
  candidateId: z.string().uuid(),
  leaseTtlSeconds: z.number().int().min(2).default(10)
}).strict();

export const DistributedLeaderLatchLeaseOutputSchema = z.object({
  isLeader: z.boolean(),
  currentLeaderId: z.string().uuid(),
  leaseExpiry: z.string().datetime()
}).strict();

export type TDistributedLeaderLatchLeaseInput = z.infer<typeof DistributedLeaderLatchLeaseInputSchema>;
export type TDistributedLeaderLatchLeaseOutput = z.infer<typeof DistributedLeaderLatchLeaseOutputSchema>;
```

## 3. Procedimento de Execução & Algoritmo
1. Tenta criar nó efêmero ou chave atômica com lease no serviço de coordenação (etcd/Zookeeper/Redis).
2. Se a chave for criada com sucesso, assume liderança (isLeader=true).
3. Inicia thread de background para renovação periódica (heartbeat a cada leaseTtlSeconds / 3).
4. Se a renovação falhar, abdica imediatamente da liderança antes do vencimento do lease.

## 4. Guardrails & Invariantes de Segurança
Ao perder o lease, o nó DEVE interromper qualquer processamento de líder ativo imediatamente.
