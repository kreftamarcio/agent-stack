---
name: distributed-peer-to-peer-kademlia-routing
description: "Roteamento e lookup em tabelas hash distribuídas (DHT) utilizando a métrica de distância XOR e k-buckets do protocolo Kademlia."
domain: distributed
status: unverified
source_repo: kreftamarcio/q1-agent-stack@0496f69a32d5e7500f4ab969569cdf95fbc4e4af:.agents/skills/q1-agent-stack/modules/distributed-peer-to-peer-kademlia-routing/SKILL.md
license: MIT
---

# Distributed Peer To Peer Kademlia Routing

Algoritmo de localização de nós e dados em redes P2P descentralizadas com complexidade de busca O(log N).

## 1. Gatilhos de Ativação & Recusa
- **Quando Usar:** Redes descentralizadas, descoberta de peers em blockchains e sistemas de arquivos distribuídos (IPFS).
- **Quando Recusar:** Topologias hierárquicas cliente-servidor ou redes com roteamento IP estático centralizado.

## 2. Contrato de Entrada e Saída (TypeScript / Zod)
```typescript
import { z } from "zod";

export const DistributedPeerToPeerKademliaRoutingInputSchema = z.object({
  targetKeyHash: z.string().regex(/^[0-9a-f]{40}$/),
  localNodeId: z.string().regex(/^[0-9a-f]{40}$/),
  kBucketSize: z.number().int().min(10).default(20)
}).strict();

export const DistributedPeerToPeerKademliaRoutingOutputSchema = z.object({
  closestNodes: z.array(z.object({
    nodeId: z.string(),
    distanceXor: z.string(),
    ipAddress: z.string()
  })),
  lookupHops: z.number().int().positive()
}).strict();

export type TDistributedPeerToPeerKademliaRoutingInput = z.infer<typeof DistributedPeerToPeerKademliaRoutingInputSchema>;
export type TDistributedPeerToPeerKademliaRoutingOutput = z.infer<typeof DistributedPeerToPeerKademliaRoutingOutputSchema>;
```

## 3. Procedimento de Execução & Algoritmo
1. Calcula a distância XOR entre o ID do nó local e o hash da chave: distance = localNodeId ^ targetKeyHash.
2. Consulta o k-bucket correspondente ao prefixo de bits comum mais próximo.
3. Dispara FIND_NODE para os nós mais próximos de forma concorrente em rodadas (alpha = 3).
4. Refina a busca iterativamente até retornar os k nós mais próximos globalmente.

## 4. Guardrails & Invariantes de Segurança
Nós que não respondem devem ser isolados em lista negra temporária para não degradar a convergência do lookup.
