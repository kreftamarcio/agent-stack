---
name: automation-parallel-scatter-gather-aggregator
description: "Agregador do padrão dispersão/reunião (scatter-gather) com consolidação de resultados parciais e timeout."
domain: automation
status: unverified
source_repo: kreftamarcio/q1-agent-stack@aa7ea733ed4875fce085320d7b533bd724c10377:.agents/skills/q1-agent-stack/modules/automation-parallel-scatter-gather-aggregator/SKILL.md
license: MIT
---

# Automation Parallel Scatter Gather Aggregator

Dispara simultaneamente requisições para múltiplos fornecedores ou serviços especializados (scatter) e aguarda as respostas até o prazo estipulado, consolidando a melhor resposta ou agregando o conjunto (gather).

## 1. Gatilhos de Ativação & Recusa
- **Quando Usar:** Cotação de preços em tempo real, consulta a múltiplos modelos de IA ou agregação de fontes de busca.
- **Quando Recusar:** Processos sequenciais onde a consulta seguinte requer os dados da resposta anterior.

## 2. Contrato de Entrada e Saída (TypeScript / Zod)
```typescript
import { z } from "zod";

export const AutomationParallelScatterGatherAggregatorInputSchema = z.object({
  targetEndpointsList: z.array(z.string()).min(2),
  maxWaitTimeoutMs: z.number().positive().default(2000),
  minimumRequiredResponses: z.number().int().positive().default(1)
}).strict();

export const AutomationParallelScatterGatherAggregatorOutputSchema = z.object({
  successfulResponsesCount: z.number().int().nonnegative(),
  timedOutEndpoints: z.array(z.string()),
  aggregatedResultsList: z.array(z.record(z.unknown())),
  isQuorumMet: z.boolean()
}).strict();

export type TAutomationParallelScatterGatherAggregatorInput = z.infer<typeof AutomationParallelScatterGatherAggregatorInputSchema>;
export type TAutomationParallelScatterGatherAggregatorOutput = z.infer<typeof AutomationParallelScatterGatherAggregatorOutputSchema>;
```

## 3. Procedimento de Execução & Algoritmo
1. Dispara requisições paralelas não-bloqueantes para todos os destinos configurados na dispersão.
2. Coleta os retornos à medida que chegam armazenando os payloads em lista thread-safe.
3. Ao atingir o tempo limite máximo (timeout), cancela as requisições que ainda estiverem pendentes.
4. Avalia se o quórum mínimo de respostas foi alcançado e devolve os resultados consolidados.

## 4. Guardrails & Invariantes de Segurança
Se o quórum mínimo de respostas não for atingido no timeout, acionar o fallback configurado.
