---
name: distributed-two-phase-commit-coordinator
description: "Coordenador de protocolo de Two-Phase Commit (2PC) com escrita prévia em journal (WAL) e garantia de atomicidade total em transações distribuídas."
domain: distributed
status: unverified
source_repo: kreftamarcio/q1-agent-stack@0496f69a32d5e7500f4ab969569cdf95fbc4e4af:.agents/skills/q1-agent-stack/modules/distributed-two-phase-commit-coordinator/SKILL.md
license: MIT
---

# Distributed Two Phase Commit Coordinator

Executa fases de Prepare e Commit em múltiplos bancos de dados com protocolo de bloqueio e logging de recuperação.

## 1. Gatilhos de Ativação & Recusa
- **Quando Usar:** Operações financeiras críticas que exigem consistência estrita ACID entre bancos de dados heterogêneos.
- **Quando Recusar:** Sistemas de alta disponibilidade e baixa latência geográfica (2PC é vulnerável a bloqueios por partição).

## 2. Contrato de Entrada e Saída (TypeScript / Zod)
```typescript
import { z } from "zod";

export const DistributedTwoPhaseCommitCoordinatorInputSchema = z.object({
  txId: z.string().uuid(),
  participants: z.array(z.string().url()).min(2),
  voteTimeoutMs: z.number().int().positive().default(5000)
}).strict();

export const DistributedTwoPhaseCommitCoordinatorOutputSchema = z.object({
  decision: z.enum(["COMMIT", "ABORT"]),
  votes: z.record(z.boolean()),
  unresponsiveParticipants: z.array(z.string())
}).strict();

export type TDistributedTwoPhaseCommitCoordinatorInput = z.infer<typeof DistributedTwoPhaseCommitCoordinatorInputSchema>;
export type TDistributedTwoPhaseCommitCoordinatorOutput = z.infer<typeof DistributedTwoPhaseCommitCoordinatorOutputSchema>;
```

## 3. Procedimento de Execução & Algoritmo
1. Escreve 'START_2PC' no journal local do coordenador com lista de participantes.
2. Envia PREPARE para todos os participantes em paralelo aguardando votos até voteTimeoutMs.
3. Se todos votarem VOTE_COMMIT, escreve COMMIT no journal e envia GLOBAL_COMMIT.
4. Se algum votar VOTE_ABORT ou estourar timeout, escreve ABORT e envia GLOBAL_ABORT.

## 4. Guardrails & Invariantes de Segurança
Coordenador deve persistir decisão em disco antes de transmitir GLOBAL_COMMIT aos participantes.
