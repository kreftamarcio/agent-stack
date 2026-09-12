---
name: distributed-consensus-raft-election
description: "Protocolo de eleição de líder e gerenciamento de termos no algoritmo de consenso Raft. Usar em clusters distribuídos para garantir que exatamente um líder seja eleito por termo. Não usar em topologias estáticas single-node."
domain: distributed
status: unverified
source_repo: kreftamarcio/q1-agent-stack@0496f69a32d5e7500f4ab969569cdf95fbc4e4af:.agents/skills/q1-agent-stack/modules/distributed-consensus-raft-election/SKILL.md
license: MIT
---

# Distributed Consensus Raft Election

Implementação do mecanismo de eleição com temporizadores aleatórios (randomized election timeout), requisição e contagem de votos majoritários.

## 1. Gatilhos de Ativação & Recusa
- **Quando Usar:** Coordenação de clusters distribuídos com tolerância a falhas por parada (crash fault-tolerant).
- **Quando Recusar:** Sistemas sem persistência de estado ou arquiteturas que exigem tolerância a falhas bizantinas (BFT).

## 2. Contrato de Entrada e Saída (TypeScript / Zod)
```typescript
import { z } from "zod";

export const DistributedConsensusRaftElectionInputSchema = z.object({
  currentTerm: z.number().int().nonnegative(),
  candidateId: z.string().uuid(),
  lastLogIndex: z.number().int().nonnegative(),
  lastLogTerm: z.number().int().nonnegative()
}).strict();

export const DistributedConsensusRaftElectionOutputSchema = z.object({
  term: z.number().int().nonnegative(),
  voteGranted: z.boolean(),
  voterId: z.string().uuid()
}).strict();

export type TDistributedConsensusRaftElectionInput = z.infer<typeof DistributedConsensusRaftElectionInputSchema>;
export type TDistributedConsensusRaftElectionOutput = z.infer<typeof DistributedConsensusRaftElectionOutputSchema>;
```

## 3. Procedimento de Execução & Algoritmo
1. Se currentTerm < term do nó local, rejeita com voteGranted=false.
2. Se o nó local já votou em outro candidato no mesmo termo, rejeita.
3. Se o log do candidato for pelo menos tão atualizado quanto o local, concede voto e reinicia election timer.
4. Persiste votedFor em armazenamento durável antes de responder.

## 4. Guardrails & Invariantes de Segurança
Nunca conceder mais de um voto por termo por nó. Persistir atomicamente antes de responder.
