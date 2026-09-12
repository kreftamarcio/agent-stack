---
name: agents-multi-agent-handoff-state-machine
description: "Protocolo de transferência de controle e estado entre agentes especializados com contratos estritos de interface."
domain: agents
status: unverified
source_repo: kreftamarcio/q1-agent-stack@6194e521c5cbc26dfbc4534fd4b9df35bb8e1cd3:.agents/skills/q1-agent-stack/modules/agents-multi-agent-handoff-state-machine/SKILL.md
license: MIT
---

# Agents Multi Agent Handoff State Machine

Administra a transição de responsabilidade operacional entre agentes distintos em uma equipe de trabalho, garantindo que o contexto compartilhado, artefatos gerados e restrições de escopo sejam preservados sem perda de informação.

## 1. Gatilhos de Ativação & Recusa
- **Quando Usar:** Sistemas multi-agente onde tarefas exigem papéis diferenciados (arquiteto, desenvolvedor, auditor, redator).
- **Quando Recusar:** Agentes autônomos monolíticos que operam com um único papel sem delegação de trabalho.

## 2. Contrato de Entrada e Saída (TypeScript / Zod)
```typescript
import { z } from "zod";

export const AgentsMultiAgentHandoffStateMachineInputSchema = z.object({
  fromAgentId: z.string(),
  toAgentId: z.string(),
  transferPayload: z.record(z.unknown()),
  allowedTransitions: z.array(z.string())
}).strict();

export const AgentsMultiAgentHandoffStateMachineOutputSchema = z.object({
  isTransitionAuthorized: z.boolean(),
  validatedContextEnvelope: z.record(z.unknown()),
  auditHandoffRecordId: z.string()
}).strict();

export type TAgentsMultiAgentHandoffStateMachineInput = z.infer<typeof AgentsMultiAgentHandoffStateMachineInputSchema>;
export type TAgentsMultiAgentHandoffStateMachineOutput = z.infer<typeof AgentsMultiAgentHandoffStateMachineOutputSchema>;
```

## 3. Procedimento de Execução & Algoritmo
1. Valida se a transição entre o agente de origem e o de destino está explicitamente autorizada na matriz de papéis.
2. Inspeciona o envelope de dados conferindo conformidade contra o schema Zod exigido pelo agente de destino.
3. Registra o evento de transferência no log de auditoria imutável com carimbo de tempo e identificador de sessão.
4. Desativa temporariamente o agente de origem e ativa o agente de destino transmitindo o contexto sanitizado.

## 4. Guardrails & Invariantes de Segurança
Proibir transferências circulares descontroladas entre agentes limitando o número total de handoffs por transação.
