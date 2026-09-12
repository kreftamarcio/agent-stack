---
name: context-dynamic-token-budget-allocator
description: "Alocador dinâmico de orçamento de tokens por nó em grafos de execução de agentes com monitoramento de exaustão."
domain: context
status: unverified
source_repo: sheenabrantleybfl8f-png/ski@ce3c5c2a386bafedd05ab1500a5a18ed8aed3a18:.agents/skills/q1-agent-stack/modules/context-dynamic-token-budget-allocator/SKILL.md
license: MIT
---

# Context Dynamic Token Budget Allocator

Monitora e distribui cotas de tokens em tempo real entre nós de planejamento, execução, teste e auditoria, prevenindo falhas de contexto estourado.

## 1. Gatilhos de Ativação & Recusa
- **Quando Usar:** Orquestração de sistemas multi-agente e grafos acíclicos dirigidos (DAGs) complexos com consumo intensivo de contexto.
- **Quando Recusar:** Chamadas isoladas a LLMs sem paralelismo ou múltiplos estágios encadeados.

## 2. Contrato de Entrada e Saída (TypeScript / Zod)
```typescript
import { z } from "zod";

export const ContextDynamicTokenBudgetAllocatorInputSchema = z.object({
  totalAvailableTokens: z.number().int().positive(),
  dagNodes: z.array(z.object({
    nodeId: z.string(),
    nodeType: z.enum(["PLANNER", "CODER", "TESTER", "AUDITOR"]),
    priorityWeight: z.number().positive()
  })).min(2)
}).strict();

export const ContextDynamicTokenBudgetAllocatorOutputSchema = z.object({
  allocatedQuotas: z.record(z.number()),
  safetyMarginTokens: z.number().int().nonnegative(),
  allocationApproved: z.boolean()
}).strict();

export type TContextDynamicTokenBudgetAllocatorInput = z.infer<typeof ContextDynamicTokenBudgetAllocatorInputSchema>;
export type TContextDynamicTokenBudgetAllocatorOutput = z.infer<typeof ContextDynamicTokenBudgetAllocatorOutputSchema>;
```

## 3. Procedimento de Execução & Algoritmo
1. Reserva margem de segurança de 15% para geração de saídas e recuperação de falhas.
2. Computa a soma ponderada das prioridades dos nós do grafo.
3. Aloca a fatia proporcional de tokens de entrada e saída para cada estágio de execução.
4. Ajusta dinamicamente as cotas em caso de término precoce de algum nó precedente.

## 4. Guardrails & Invariantes de Segurança
A soma de todas as cotas alocadas mais a margem de segurança nunca deve ultrapassar o limite de contexto do modelo.
