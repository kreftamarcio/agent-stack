---
name: automation-temporal-workflow-deterministic-replayer
description: "Mecanismo de replay e verificação determinística de histórico de eventos de workflows Temporal."
domain: automation
status: unverified
source_repo: kreftamarcio/q1-agent-stack@aa7ea733ed4875fce085320d7b533bd724c10377:.agents/skills/q1-agent-stack/modules/automation-temporal-workflow-deterministic-replayer/SKILL.md
license: MIT
---

# Automation Temporal Workflow Deterministic Replayer

Executa o histórico de eventos gravados contra o código do workflow para assegurar que alterações no código de automação não quebraram o determinismo da máquina de estados durante atualizações de versão.

## 1. Gatilhos de Ativação & Recusa
- **Quando Usar:** Testes de regressão e validação de compatibilidade retroativa antes do deploy de novos workflows.
- **Quando Recusar:** Workflows stateless simples sem histórico de execução persistente.

## 2. Contrato de Entrada e Saída (TypeScript / Zod)
```typescript
import { z } from "zod";

export const AutomationTemporalWorkflowDeterministicReplayerInputSchema = z.object({
  workflowHistoryJson: z.string(),
  workflowDefinitionModulePath: z.string(),
  strictCompatibilityMode: z.boolean().default(true)
}).strict();

export const AutomationTemporalWorkflowDeterministicReplayerOutputSchema = z.object({
  replaySucceeded: z.boolean(),
  divergentEventId: z.string().optional(),
  totalReplayedEvents: z.number().int().positive(),
  compatibilityReport: z.string()
}).strict();

export type TAutomationTemporalWorkflowDeterministicReplayerInput = z.infer<typeof AutomationTemporalWorkflowDeterministicReplayerInputSchema>;
export type TAutomationTemporalWorkflowDeterministicReplayerOutput = z.infer<typeof AutomationTemporalWorkflowDeterministicReplayerOutputSchema>;
```

## 3. Procedimento de Execução & Algoritmo
1. Carrega o histórico completo de eventos da execução prévia do workflow a partir do repositório.
2. Instancia o executor do workflow em modo sandbox isolando acesso a relógio e geradores aleatórios.
3. Alimenta as respostas históricas de atividades conferindo se as chamadas coincidem 1 a 1 com o código.
4. Identifica discrepâncias de branching acusando erro caso ocorra divergência de determinismo.

## 4. Guardrails & Invariantes de Segurança
Nunca permitir deploy de workflow que resulte em incompatibilidade com histórico em andamento.
