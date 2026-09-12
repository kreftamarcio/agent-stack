---
name: distributed-sharding-rebalance-migrator
description: "Migração e rebalanceamento de partições e shards em bancos de dados distribuídos com leitura em sombra e escrita dupla sem downtime."
domain: distributed
status: unverified
source_repo: kreftamarcio/q1-agent-stack@0496f69a32d5e7500f4ab969569cdf95fbc4e4af:.agents/skills/q1-agent-stack/modules/distributed-sharding-rebalance-migrator/SKILL.md
license: MIT
---

# Distributed Sharding Rebalance Migrator

Estratégia de 4 fases para mover shards de dados entre nós de armazenamento com verificação contínua de integridade.

## 1. Gatilhos de Ativação & Recusa
- **Quando Usar:** Crescimento volumétrico do cluster exigindo re-particionamento ou balanceamento de nós sobrecarregados.
- **Quando Recusar:** Bancos com particionamento automático nativo gerenciado transparente pelo storage engine.

## 2. Contrato de Entrada e Saída (TypeScript / Zod)
```typescript
import { z } from "zod";

export const DistributedShardingRebalanceMigratorInputSchema = z.object({
  shardId: z.string(),
  sourceNode: z.string(),
  targetNode: z.string(),
  keyspaceRange: z.object({ start: z.number().int(), end: z.number().int() })
}).strict();

export const DistributedShardingRebalanceMigratorOutputSchema = z.object({
  phase: z.enum(["DUAL_WRITE", "BACKFILL_COPY", "VERIFY_PARITY", "CUTOVER_COMPLETED"]),
  divergenceCount: z.number().int().nonnegative(),
  migratedKeys: z.number().int().nonnegative()
}).strict();

export type TDistributedShardingRebalanceMigratorInput = z.infer<typeof DistributedShardingRebalanceMigratorInputSchema>;
export type TDistributedShardingRebalanceMigratorOutput = z.infer<typeof DistributedShardingRebalanceMigratorOutputSchema>;
```

## 3. Procedimento de Execução & Algoritmo
1. Habilita escrita dupla (dual-write) para novas mutações no keyspace alvo.
2. Executa backfill incremental copiando dados históricos do nó de origem para o nó de destino.
3. Executa verificação criptográfica de paridade por amostragem de hashes Merkle.
4. Realiza o cutover de leitura para o nó alvo e desativa leituras no nó de origem.

## 4. Guardrails & Invariantes de Segurança
Cutover só pode ser executado quando divergenceCount for estritamente igual a zero.
