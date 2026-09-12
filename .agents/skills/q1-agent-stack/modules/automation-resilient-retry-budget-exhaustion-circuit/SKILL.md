---
name: automation-resilient-retry-budget-exhaustion-circuit
description: "Orçamento de retentativas (retry budget) para prevenção de sobrecarga em serviços downstream instáveis."
domain: automation
status: unverified
source_repo: kreftamarcio/q1-agent-stack@aa7ea733ed4875fce085320d7b533bd724c10377:.agents/skills/q1-agent-stack/modules/automation-resilient-retry-budget-exhaustion-circuit/SKILL.md
license: MIT
---

# Automation Resilient Retry Budget Exhaustion Circuit

Limita a proporção de requisições de retentativa em relação ao volume total de requisições enviadas (ex: máximo de 10% do tráfego para retries), impedindo que retentativas piorem a instabilidade do parceiro.

## 1. Gatilhos de Ativação & Recusa
- **Quando Usar:** Sistemas de alta escala que se comunicam com serviços compartilhados propensos a saturação.
- **Quando Recusar:** Processos isolados de baixa escala com volume insignificante de chamadas por minuto.

## 2. Contrato de Entrada e Saída (TypeScript / Zod)
```typescript
import { z } from "zod";

export const AutomationResilientRetryBudgetExhaustionCircuitInputSchema = z.object({
  totalRequestsInWindow: z.number().int().positive(),
  currentRetryRequestsInWindow: z.number().int().nonnegative(),
  maxRetryBudgetRatio: z.number().min(0.01).max(0.5).default(0.1)
}).strict();

export const AutomationResilientRetryBudgetExhaustionCircuitOutputSchema = z.object({
  isRetryPermitted: z.boolean(),
  currentRetryRatio: z.number().min(0).max(1),
  remainingRetryTokens: z.number().int().nonnegative(),
  policyEnforcementAction: z.enum(['ALLOW_RETRY', 'DROP_AND_DLQ', 'FAST_FAIL'])
}).strict();

export type TAutomationResilientRetryBudgetExhaustionCircuitInput = z.infer<typeof AutomationResilientRetryBudgetExhaustionCircuitInputSchema>;
export type TAutomationResilientRetryBudgetExhaustionCircuitOutput = z.infer<typeof AutomationResilientRetryBudgetExhaustionCircuitOutputSchema>;
```

## 3. Procedimento de Execução & Algoritmo
1. Registra cada chamada primária adicionando créditos proporcionais ao orçamento de retentativas.
2. Ao ocorrer uma falha, consulta o saldo de créditos antes de autorizar a execução de nova tentativa.
3. Se a razão de retries exceder o orçamento estipulado (ex: 10%), rejeita a nova tentativa imediatamente.
4. Encaminha o evento para a DLQ ou devolve falha rápida sem onerar o serviço downstream debilitado.

## 4. Guardrails & Invariantes de Segurança
Proibir que a fração de requisições de retentativa ultrapasse 20% do volume global de tráfego.
