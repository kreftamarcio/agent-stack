---
name: agents-autonomous-checkpoint-recovery-manager
description: "Gravação periódica de checkpoints de estado permitindo recuperação e retentativa a partir do último nó íntegro."
domain: agents
status: unverified
source_repo: kreftamarcio/q1-agent-stack@6194e521c5cbc26dfbc4534fd4b9df35bb8e1cd3:.agents/skills/q1-agent-stack/modules/agents-autonomous-checkpoint-recovery-manager/SKILL.md
license: MIT
---

# Agents Autonomous Checkpoint Recovery Manager

Serializa o estado completo da sessão do agente (memória, variáveis de contexto, histórico de ações) após cada etapa bem-sucedida, possibilitando reiniciar o trabalho imediatamente após interrupções sem refazer tarefas concluídas.

## 1. Gatilhos de Ativação & Recusa
- **Quando Usar:** Workflows de longa duração, execuções noturnas em lote e pipelines com alto risco de falha de conexão.
- **Quando Recusar:** Operações instantâneas de poucas etapas em que o custo de persistência supere o de repetição.

## 2. Contrato de Entrada e Saída (TypeScript / Zod)
```typescript
import { z } from "zod";

export const AgentsAutonomousCheckpointRecoveryManagerInputSchema = z.object({
  sessionIdentifier: z.string(),
  checkpointPayload: z.record(z.unknown()),
  checkpointRetentionLimit: z.number().int().positive().default(5)
}).strict();

export const AgentsAutonomousCheckpointRecoveryManagerOutputSchema = z.object({
  checkpointSavedSuccessfully: z.boolean(),
  checkpointHash: z.string().length(64),
  restorationPointId: z.string()
}).strict();

export type TAgentsAutonomousCheckpointRecoveryManagerInput = z.infer<typeof AgentsAutonomousCheckpointRecoveryManagerInputSchema>;
export type TAgentsAutonomousCheckpointRecoveryManagerOutput = z.infer<typeof AgentsAutonomousCheckpointRecoveryManagerOutputSchema>;
```

## 3. Procedimento de Execução & Algoritmo
1. Captura o estado atual das variáveis e o índice da última etapa concluída com sucesso no grafo.
2. Computa o hash de integridade SHA-256 sobre a estrutura serializada em formato JSON canônico.
3. Grava o arquivo de checkpoint em armazenamento persistente rotacionando cópias antigas.
4. Disponibiliza o ponto de restauração para que a sessão possa ser retomada a qualquer instante.

## 4. Guardrails & Invariantes de Segurança
Garantir atomicidade na gravação do checkpoint utilizando escrita temporária seguida de renomeação.
