---
name: quality-state-machine-invariant-verifier
description: "Verificação estrita de invariantes e transições proibidas em máquinas de estados finitos."
domain: quality
status: unverified
source_repo: sheenabrantleybfl8f-png/ski@01bf1d9429af47e19301926412b9672b1ba8a751:.agents/skills/q1-agent-stack/modules/quality-state-machine-invariant-verifier/SKILL.md
license: MIT
---

# Quality State Machine Invariant Verifier

Testa exaustivamente todos os caminhos possíveis de um autômato de estados, assegurando que transições inválidas sejam categoricamente rejeitadas e que os invariantes globais se mantenham.

## 1. Gatilhos de Ativação & Recusa
- **Quando Usar:** Máquinas de estados de pedidos, fluxos de autenticação, ciclo de vida de transações financeiras e esteiras de aprovação.
- **Quando Recusar:** Fluxos puramente lineares sem bifurcação de estado.

## 2. Contrato de Entrada e Saída (TypeScript / Zod)
```typescript
import { z } from "zod";

export const QualityStateMachineInvariantVerifierInputSchema = z.object({
  allowedTransitionsTable: z.record(z.array(z.string())),
  invariantsCheckRoutineName: z.string(),
  simulatedEventsSequence: z.array(z.object({ event: z.string(), payload: z.unknown().optional() }))
}).strict();

export const QualityStateMachineInvariantVerifierOutputSchema = z.object({
  allTransitionsValid: z.boolean(),
  illegalTransitionAttempted: z.object({ fromState: z.string(), event: z.string() }).optional(),
  invariantsViolated: z.array(z.string()),
  finalState: z.string()
}).strict();

export type TQualityStateMachineInvariantVerifierInput = z.infer<typeof QualityStateMachineInvariantVerifierInputSchema>;
export type TQualityStateMachineInvariantVerifierOutput = z.infer<typeof QualityStateMachineInvariantVerifierOutputSchema>;
```

## 3. Procedimento de Execução & Algoritmo
1. Carrega o grafo formal de estados e a matriz de transições permitidas.
2. Inicializa a máquina no estado canônico inicial validando os invariantes de partida.
3. Dispara sequencialmente a lista de eventos monitorando a transição resultante.
4. Se ocorrer evento não permitido para o estado atual, rejeita a transição e valida o lançamento de exceção.

## 4. Guardrails & Invariantes de Segurança
Garantir que estados terminais nunca aceitem transições para estados intermediários.
