---
name: agents-state-machine-invariant-verifier
description: "Verificador formal de invariantes de transição de estado garantindo ausência de deadlocks e estados proibidos."
domain: agents
status: unverified
source_repo: kreftamarcio/q1-agent-stack@6194e521c5cbc26dfbc4534fd4b9df35bb8e1cd3:.agents/skills/q1-agent-stack/modules/agents-state-machine-invariant-verifier/SKILL.md
license: MIT
---

# Agents State Machine Invariant Verifier

Monitora continuamente o vetor de estado do agente contra um conjunto de regras lógicas de sistema, impedindo transições ilegais, ciclos de espera bloqueantes e garantindo que o agente sempre convirja para um estado terminal válido.

## 1. Gatilhos de Ativação & Recusa
- **Quando Usar:** Agentes que operam processos de negócio críticos, esteiras de aprovação e máquinas de venda automatizadas.
- **Quando Recusar:** Assistentes puramente conversacionais sem transições formais de estado de negócio.

## 2. Contrato de Entrada e Saída (TypeScript / Zod)
```typescript
import { z } from "zod";

export const AgentsStateMachineInvariantVerifierInputSchema = z.object({
  currentState: z.string(),
  proposedNextState: z.string(),
  stateContextVariables: z.record(z.unknown()),
  prohibitedStatePairs: z.array(z.object({ from: z.string(), to: z.string() }))
}).strict();

export const AgentsStateMachineInvariantVerifierOutputSchema = z.object({
  isValidTransition: z.boolean(),
  violatedInvariantName: z.string().optional(),
  resultingState: z.string()
}).strict();

export type TAgentsStateMachineInvariantVerifierInput = z.infer<typeof AgentsStateMachineInvariantVerifierInputSchema>;
export type TAgentsStateMachineInvariantVerifierOutput = z.infer<typeof AgentsStateMachineInvariantVerifierOutputSchema>;
```

## 3. Procedimento de Execução & Algoritmo
1. Consulta a tabela canônica de transições permitidas para o estado corrente do agente.
2. Avalia as pré-condições e guardas lógicas exigidas para a transição solicitada.
3. Confere se o par de transição não figura na matriz de combinações proibidas ou perigosas.
4. Autoriza a alteração de estado e atualiza o histórico de auditoria de transições.

## 4. Guardrails & Invariantes de Segurança
Bloquear imediatamente a execução e emitir alerta de auditoria caso ocorra tentativa de transição proibida.
