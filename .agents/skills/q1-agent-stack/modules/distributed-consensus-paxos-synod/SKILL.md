---
name: distributed-consensus-paxos-synod
description: "Fase de preparação e aceitação de propostas em consenso Paxos (Synod). Usar para concordância de valor único em redes assíncronas sujeitas a atrasos e quedas de mensagens. Não usar para sequenciamento contínuo de streams de alta vazão."
domain: distributed
status: unverified
source_repo: sheenabrantleybfl8f-png/ski@0496f69a32d5e7500f4ab969569cdf95fbc4e4af:.agents/skills/q1-agent-stack/modules/distributed-consensus-paxos-synod/SKILL.md
license: MIT
---

# Distributed Consensus Paxos Synod

Implementação das duas fases clássicas do Paxos: Phase 1 (Prepare/Promise) e Phase 2 (Propose/Accept).

## 1. Gatilhos de Ativação & Recusa
- **Quando Usar:** Tomada de decisão consensual imutável de valor único em nós concorrentes.
- **Quando Recusar:** Sistemas que necessitam de baixa latência em escrita sequencial contínua (usar Multi-Paxos ou Raft).

## 2. Contrato de Entrada e Saída (TypeScript / Zod)
```typescript
import { z } from "zod";

export const DistributedConsensusPaxosSynodInputSchema = z.object({
  proposalNumber: z.number().int().positive(),
  proposerId: z.string().uuid(),
  proposedValue: z.string().optional()
}).strict();

export const DistributedConsensusPaxosSynodOutputSchema = z.object({
  phase: z.enum(["PROMISE", "ACCEPT", "NACK"]),
  promisedProposalNumber: z.number().int().positive(),
  acceptedValue: z.string().nullable()
}).strict();

export type TDistributedConsensusPaxosSynodInput = z.infer<typeof DistributedConsensusPaxosSynodInputSchema>;
export type TDistributedConsensusPaxosSynodOutput = z.infer<typeof DistributedConsensusPaxosSynodOutputSchema>;
```

## 3. Procedimento de Execução & Algoritmo
1. Ao receber Prepare(n), se n > maxPromised, aceitador promete não aceitar propostas < n e retorna a de maior número já aceita.
2. Propositor reúne promessas de maioria de aceitadores.
3. Propositor envia Propose(n, v) onde v é o valor da promessa com maior número ou seu próprio valor.
4. Aceitadores registram valor se n >= maxPromised.

## 4. Guardrails & Invariantes de Segurança
Proposta só se torna comitada após quorum majoritário de acceptances confirmado.
