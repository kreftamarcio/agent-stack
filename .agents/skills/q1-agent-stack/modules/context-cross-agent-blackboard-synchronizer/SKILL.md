---
name: context-cross-agent-blackboard-synchronizer
description: "Quadro-negro compartilhado com locking otimista e controle de concorrência para sincronização de contexto."
domain: context
status: unverified
source_repo: sheenabrantleybfl8f-png/ski@ce3c5c2a386bafedd05ab1500a5a18ed8aed3a18:.agents/skills/q1-agent-stack/modules/context-cross-agent-blackboard-synchronizer/SKILL.md
license: MIT
---

# Context Cross Agent Blackboard Synchronizer

Permite que agentes autônomos heterogêneos publiquem descobertas e leiam o estado comum de um projeto através de um quadro-negro compartilhado transacional.

## 1. Gatilhos de Ativação & Recusa
- **Quando Usar:** Equipes de agentes especializados (arquiteto, desenvolvedor, testador, auditor) operando cooperativamente em paralelo.
- **Quando Recusar:** Agente único monolítico executando em processo sequencial isolado.

## 2. Contrato de Entrada e Saída (TypeScript / Zod)
```typescript
import { z } from "zod";

export const ContextCrossAgentBlackboardSynchronizerInputSchema = z.object({
  blackboardNamespace: z.string(),
  proposingAgentId: z.string(),
  expectedVersion: z.number().int().nonnegative(),
  stateUpdatePayload: z.record(z.any())
}).strict();

export const ContextCrossAgentBlackboardSynchronizerOutputSchema = z.object({
  isCommitted: z.boolean(),
  newVersionNumber: z.number().int().positive(),
  conflictDetected: z.boolean(),
  auditTrailEntryId: z.string().uuid()
}).strict();

export type TContextCrossAgentBlackboardSynchronizerInput = z.infer<typeof ContextCrossAgentBlackboardSynchronizerInputSchema>;
export type TContextCrossAgentBlackboardSynchronizerOutput = z.infer<typeof ContextCrossAgentBlackboardSynchronizerOutputSchema>;
```

## 3. Procedimento de Execução & Algoritmo
1. Inspeciona a versão atual da partição do quadro-negro sob modificação.
2. Se expectedVersion != currentVersion, declara conflito de concorrência otimista e solicita re-leitura.
3. Aplica a atualização de estado em transação atômica incrementando o número de versão.
4. Notifica todos os agentes inscritos via eventos pub/sub sobre a nova versão do contexto.

## 4. Guardrails & Invariantes de Segurança
Proibido sobrescrever o quadro-negro compartilhado sem verificar a compatibilidade de versão otimista.
