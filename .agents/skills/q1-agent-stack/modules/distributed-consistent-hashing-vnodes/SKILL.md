---
name: distributed-consistent-hashing-vnodes
description: "Roteamento determinístico em anel de hash consistente com réplicas virtuais (vnodes) para distribuição uniforme e adição/remoção de nós sem re-hash massivo."
domain: distributed
status: unverified
source_repo: kreftamarcio/q1-agent-stack@0496f69a32d5e7500f4ab969569cdf95fbc4e4af:.agents/skills/q1-agent-stack/modules/distributed-consistent-hashing-vnodes/SKILL.md
license: MIT
---

# Distributed Consistent Hashing Vnodes

Mapeia chaves e servidores em um anel numérico uniforme [0, 2^32-1] minimizando movimentação de dados.

## 1. Gatilhos de Ativação & Recusa
- **Quando Usar:** Sistemas de cache distribuído (Redis/Memcached clusters) e particionamento de bancos NoSQL.
- **Quando Recusar:** Sistemas centralizados com quantidade fixa e imutável de servidores.

## 2. Contrato de Entrada e Saída (TypeScript / Zod)
```typescript
import { z } from "zod";

export const DistributedConsistentHashingVnodesInputSchema = z.object({
  key: z.string(),
  activeNodes: z.array(z.string()).min(1),
  vnodesPerNode: z.number().int().min(10).default(100)
}).strict();

export const DistributedConsistentHashingVnodesOutputSchema = z.object({
  assignedNode: z.string(),
  vnodeHash: z.number().int().nonnegative(),
  replicaNodes: z.array(z.string())
}).strict();

export type TDistributedConsistentHashingVnodesInput = z.infer<typeof DistributedConsistentHashingVnodesInputSchema>;
export type TDistributedConsistentHashingVnodesOutput = z.infer<typeof DistributedConsistentHashingVnodesOutputSchema>;
```

## 3. Procedimento de Execução & Algoritmo
1. Gera vnodes hashes para cada nó físico ativo usando MurmurHash3 ou SHA-256.
2. Mantém os pontos ordenados em uma árvore binária balanceada (anel).
3. Computa o hash da chave solicitada e busca no anel o primeiro nó no sentido horário (ceiling entry).
4. Retorna o nó principal e os próximos nós distintos no anel para replicação.

## 4. Guardrails & Invariantes de Segurança
Adição ou remoção de nós deve transferir no máximo 1/N das chaves do cluster.
