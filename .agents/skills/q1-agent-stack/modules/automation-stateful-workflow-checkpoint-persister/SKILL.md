---
name: automation-stateful-workflow-checkpoint-persister
description: "Persistência e recuperação de checkpoints de estado em workflows de longa duração com suporte a reidratação."
domain: automation
status: unverified
source_repo: kreftamarcio/q1-agent-stack@aa7ea733ed4875fce085320d7b533bd724c10377:.agents/skills/q1-agent-stack/modules/automation-stateful-workflow-checkpoint-persister/SKILL.md
license: MIT
---

# Automation Stateful Workflow Checkpoint Persister

Serializa e grava periodicamente o snapshot do estado de um workflow distribuído, permitindo que a execução seja retomada do nó exato em que foi interrompida em caso de falha de processo ou reinicialização.

## 1. Gatilhos de Ativação & Recusa
- **Quando Usar:** Workflows que dependem de aprovação humana, callbacks assíncronos ou demoram horas/dias.
- **Quando Recusar:** Operações transacionais de curtíssima duração (menos de 500ms).

## 2. Contrato de Entrada e Saída (TypeScript / Zod)
```typescript
import { z } from "zod";

export const AutomationStatefulWorkflowCheckpointPersisterInputSchema = z.object({
  workflowInstanceId: z.string(),
  stepIdentifier: z.string(),
  stateSnapshot: z.record(z.unknown()),
  storageBackend: z.enum(['POSTGRES', 'REDIS', 'S3_JSON'])
}).strict();

export const AutomationStatefulWorkflowCheckpointPersisterOutputSchema = z.object({
  checkpointSaved: z.boolean(),
  checkpointId: z.string(),
  persistedAtTimestamp: z.string(),
  serializedBytesSize: z.number().int().positive()
}).strict();

export type TAutomationStatefulWorkflowCheckpointPersisterInput = z.infer<typeof AutomationStatefulWorkflowCheckpointPersisterInputSchema>;
export type TAutomationStatefulWorkflowCheckpointPersisterOutput = z.infer<typeof AutomationStatefulWorkflowCheckpointPersisterOutputSchema>;
```

## 3. Procedimento de Execução & Algoritmo
1. Captura o estado das variáveis de execução e pilha de chamadas do nó atual.
2. Valida se o snapshot não contém referências a objetos circulares ou sockets não-serializáveis.
3. Grava o checkpoint atomicamente no backend persistente acompanhado de hash de integridade.
4. Disponibiliza método determinístico de reidratação que valida o hash antes de restabelecer o contexto.

## 4. Guardrails & Invariantes de Segurança
Proibir checkpoints com estado intermediário não-persistido no banco relacional canônico.
