---
name: automation-deadlock-prevention-resource-order-sorter
description: "Ordenador determinístico de aquisição de recursos para prevenção de impasses (deadlocks) em automações concorrentes."
domain: automation
status: unverified
source_repo: kreftamarcio/q1-agent-stack@aa7ea733ed4875fce085320d7b533bd724c10377:.agents/skills/q1-agent-stack/modules/automation-deadlock-prevention-resource-order-sorter/SKILL.md
license: MIT
---

# Automation Deadlock Prevention Resource Order Sorter

Ordena lexicograficamente os identificadores de recursos múltiplos antes da solicitação de locks em transações concorrentes, assegurando a quebra da condição de espera circular de Coffman.

## 1. Gatilhos de Ativação & Recusa
- **Quando Usar:** Automações que precisam atualizar múltiplos registros dependentes simultaneamente (transferências entre contas).
- **Quando Recusar:** Operações que manipulam sempre um único recurso isolado.

## 2. Contrato de Entrada e Saída (TypeScript / Zod)
```typescript
import { z } from "zod";

export const AutomationDeadlockPreventionResourceOrderSorterInputSchema = z.object({
  requestedResourceKeys: z.array(z.string()).min(2),
  transactionId: z.string()
}).strict();

export const AutomationDeadlockPreventionResourceOrderSorterOutputSchema = z.object({
  sortedResourceKeys: z.array(z.string()),
  lockAcquisitionPlan: z.array(z.object({ lockOrder: z.number().int().positive(), resourceKey: z.string() })),
  isDeadlockSafe: z.boolean()
}).strict();

export type TAutomationDeadlockPreventionResourceOrderSorterInput = z.infer<typeof AutomationDeadlockPreventionResourceOrderSorterInputSchema>;
export type TAutomationDeadlockPreventionResourceOrderSorterOutput = z.infer<typeof AutomationDeadlockPreventionResourceOrderSorterOutputSchema>;
```

## 3. Procedimento de Execução & Algoritmo
1. Recebe a lista de chaves de recursos que precisam ser bloqueados durante a execução do processo.
2. Remove chaves duplicadas e aplica ordenação lexicográfica determinística estrita (UTF-8 bytes).
3. Monta o plano de aquisição sequencial de locks seguindo rigorosamente a ordenação obtida.
4. Executa a aquisição dos locks garantindo que todos os processos concorrentes disputem recursos na mesma ordem.

## 4. Guardrails & Invariantes de Segurança
Nunca solicitar locks de recursos múltiplos fora da ordenação estrita calculada pelo ordenador.
