---
name: distributed-wal-journal-replay
description: "Write-Ahead Logging (WAL) com persistência síncrona (fsync) e algoritmo de replay para recuperação determinística de estado após crash de nó."
domain: distributed
status: unverified
source_repo: kreftamarcio/q1-agent-stack@0496f69a32d5e7500f4ab969569cdf95fbc4e4af:.agents/skills/q1-agent-stack/modules/distributed-wal-journal-replay/SKILL.md
license: MIT
---

# Distributed Wal Journal Replay

Assegura durabilidade gravando todas as mutações no log sequencial em disco antes de aplicá-las na memória volátil.

## 1. Gatilhos de Ativação & Recusa
- **Quando Usar:** Engines de bancos de dados, filas duráveis e máquinas de estados transacionais.
- **Quando Recusar:** Caches voláteis puros em memória onde perda de dados em reinicialização é aceitável.

## 2. Contrato de Entrada e Saída (TypeScript / Zod)
```typescript
import { z } from "zod";

export const DistributedWalJournalReplayInputSchema = z.object({
  walDirectory: z.string(),
  lastCheckpointedLsn: z.number().int().nonnegative(),
  fsyncStrategy: z.enum(["ALWAYS", "BATCHED", "PERIODIC"])
}).strict();

export const DistributedWalJournalReplayOutputSchema = z.object({
  recoveredEntriesCount: z.number().int().nonnegative(),
  lastValidLsn: z.number().int().nonnegative(),
  corruptedEntriesSkipped: z.number().int().nonnegative()
}).strict();

export type TDistributedWalJournalReplayInput = z.infer<typeof DistributedWalJournalReplayInputSchema>;
export type TDistributedWalJournalReplayOutput = z.infer<typeof DistributedWalJournalReplayOutputSchema>;
```

## 3. Procedimento de Execução & Algoritmo
1. Na escrita: empacota registro com LSN monotônico, timestamp e checksum CRC32.
2. Grava no final do arquivo de log e aciona fsync conforme fsyncStrategy.
3. Na recuperação: lê o log a partir do lastCheckpointedLsn validando o CRC32 de cada entrada.
4. Re-aplica as mutações válidas na máquina de estado in-memory até o último registro intacto.
5. Trunca quaisquer bytes parciais corrompidos no final do arquivo decorrentes de corte abrupto de energia.

## 4. Guardrails & Invariantes de Segurança
Nenhuma mutação em memória pode ser confirmada ao cliente antes de o WAL ter executado o fsync em disco.
