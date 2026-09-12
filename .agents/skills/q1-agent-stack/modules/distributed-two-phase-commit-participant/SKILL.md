---
name: distributed-two-phase-commit-participant
description: "Participante em transações Two-Phase Commit (2PC) com gerenciamento de locks locais, persistência em WAL e resposta a comandos do coordenador."
domain: distributed
status: unverified
source_repo: kreftamarcio/q1-agent-stack@0496f69a32d5e7500f4ab969569cdf95fbc4e4af:.agents/skills/q1-agent-stack/modules/distributed-two-phase-commit-participant/SKILL.md
license: MIT
---

# Distributed Two Phase Commit Participant

Gerencia o ciclo de vida do recurso local em transação distribuída, garantindo execução ou descarte determinístico.

## 1. Gatilhos de Ativação & Recusa
- **Quando Usar:** Bancos de dados e gerenciadores de recursos que participam de transações distribuídas coordenadas.
- **Quando Recusar:** Serviços autônomos orientados a microsserviços fracamente acoplados (preferir Sagas).

## 2. Contrato de Entrada e Saída (TypeScript / Zod)
```typescript
import { z } from "zod";

export const DistributedTwoPhaseCommitParticipantInputSchema = z.object({
  txId: z.string().uuid(),
  command: z.enum(["PREPARE", "COMMIT", "ABORT"]),
  localLockKey: z.string()
}).strict();

export const DistributedTwoPhaseCommitParticipantOutputSchema = z.object({
  voteOrAck: z.enum(["VOTE_COMMIT", "VOTE_ABORT", "ACK_COMMITTED", "ACK_ABORTED"]),
  locked: z.boolean()
}).strict();

export type TDistributedTwoPhaseCommitParticipantInput = z.infer<typeof DistributedTwoPhaseCommitParticipantInputSchema>;
export type TDistributedTwoPhaseCommitParticipantOutput = z.infer<typeof DistributedTwoPhaseCommitParticipantOutputSchema>;
```

## 3. Procedimento de Execução & Algoritmo
1. No comando PREPARE: aloca locks exclusivos, valida restrições locais e grava transação preparada em WAL.
2. Se locks e validações tiverem êxito, responde VOTE_COMMIT; caso contrário responde VOTE_ABORT.
3. No comando COMMIT: aplica as alterações preparadas, libera locks e responde ACK_COMMITTED.
4. No comando ABORT: reverte alterações preparadas, libera locks e responde ACK_ABORTED.

## 4. Guardrails & Invariantes de Segurança
Locks adquiridos durante PREPARE jamais podem ser liberados até receber COMMIT ou ABORT explícito.
