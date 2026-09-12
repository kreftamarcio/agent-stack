---
name: context-long-horizon-milestone-checkpoint
description: "Checkpoint de marcos intermediários e invariantes de progresso serializados em formato determinístico."
domain: context
status: unverified
source_repo: kreftamarcio/q1-agent-stack@ce3c5c2a386bafedd05ab1500a5a18ed8aed3a18:.agents/skills/q1-agent-stack/modules/context-long-horizon-milestone-checkpoint/SKILL.md
license: MIT
---

# Context Long Horizon Milestone Checkpoint

Grava em disco o progresso exato de tarefas longas na forma de marcos atingidos, permitindo reinício transparente caso o processo seja interrompido.

## 1. Gatilhos de Ativação & Recusa
- **Quando Usar:** Campanhas de migração de dados de grande porte, aquisição massiva de skills e builds demoradas.
- **Quando Recusar:** Tarefas pontuais atômicas de curta duração que completam em poucos segundos.

## 2. Contrato de Entrada e Saída (TypeScript / Zod)
```typescript
import { z } from "zod";

export const ContextLongHorizonMilestoneCheckpointInputSchema = z.object({
  campaignId: z.string(),
  milestoneIndex: z.number().int().nonnegative(),
  completedSteps: z.array(z.string()),
  pendingSteps: z.array(z.string()),
  stateSnapshot: z.record(z.any())
}).strict();

export const ContextLongHorizonMilestoneCheckpointOutputSchema = z.object({
  checkpointFileUri: z.string(),
  checkpointSha256: z.string().regex(/^[0-9a-f]{64}$/),
  canResumeDeterministically: z.literal(true)
}).strict();

export type TContextLongHorizonMilestoneCheckpointInput = z.infer<typeof ContextLongHorizonMilestoneCheckpointInputSchema>;
export type TContextLongHorizonMilestoneCheckpointOutput = z.infer<typeof ContextLongHorizonMilestoneCheckpointOutputSchema>;
```

## 3. Procedimento de Execução & Algoritmo
1. Normaliza e canonicaliza o objeto de estado intermediário em JSON determinístico.
2. Computa o digest SHA-256 dos dados e grava no arquivo de checkpoint no disco.
3. Atualiza o ponteiro de último marco concluído no manifesto central da campanha.
4. Permite que o orquestrador retome a execução diretamente do ponto salvo sem retrabalho.

## 4. Guardrails & Invariantes de Segurança
Checkpoints gravados sem integridade de hash SHA-256 devem ser rejeitados durante o procedimento de recuperação.
