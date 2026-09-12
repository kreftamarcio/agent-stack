---
name: automation-circuit-breaker-two-step-half-open
description: "Disjuntor de circuito de duas etapas com sondagem controlada de recuperação no estado meio-aberto."
domain: automation
status: unverified
source_repo: kreftamarcio/q1-agent-stack@aa7ea733ed4875fce085320d7b533bd724c10377:.agents/skills/q1-agent-stack/modules/automation-circuit-breaker-two-step-half-open/SKILL.md
license: MIT
---

# Automation Circuit Breaker Two Step Half Open

Protege sistemas integrados contra sobrecarga quando um serviço externo falha, abrindo o circuito após taxa de erro crítica e permitindo apenas requisições de sonda estritamente dosadas no estado meio-aberto.

## 1. Gatilhos de Ativação & Recusa
- **Quando Usar:** Gateways de API e nós de orquestração integrados a múltiplos microsserviços.
- **Quando Recusar:** Chamadas locais idempotentes em memória que não dependem de rede.

## 2. Contrato de Entrada e Saída (TypeScript / Zod)
```typescript
import { z } from "zod";

export const AutomationCircuitBreakerTwoStepHalfOpenInputSchema = z.object({
  circuitName: z.string(),
  failureThresholdPercent: z.number().min(1).max(100).default(50),
  halfOpenProbeCount: z.number().int().positive().default(3),
  resetTimeoutMs: z.number().positive().default(15000)
}).strict();

export const AutomationCircuitBreakerTwoStepHalfOpenOutputSchema = z.object({
  circuitState: z.enum(['CLOSED', 'OPEN', 'HALF_OPEN']),
  allowExecution: z.boolean(),
  consecutiveSuccessesRequired: z.number().int().positive()
}).strict();

export type TAutomationCircuitBreakerTwoStepHalfOpenInput = z.infer<typeof AutomationCircuitBreakerTwoStepHalfOpenInputSchema>;
export type TAutomationCircuitBreakerTwoStepHalfOpenOutput = z.infer<typeof AutomationCircuitBreakerTwoStepHalfOpenOutputSchema>;
```

## 3. Procedimento de Execução & Algoritmo
1. Registra o resultado de cada chamada incrementando contadores de sucesso e falha.
2. Se a taxa de erro ultrapassar o limite na janela deslizante, comuta o estado para ABERTO.
3. Aguarda o timeout de resfriamento e transiciona para MEIO-ABERTO, liberando requisições sonda.
4. Se todas as sondas tiverem êxito, fecha o circuito; se uma única falhar, reabre imediatamente.

## 4. Guardrails & Invariantes de Segurança
No estado MEIO-ABERTO, rejeitar todas as requisições normais que excederem o contingente de sondas.
