---
name: automation-dynamic-routing-event-filter-evaluator
description: "Avaliador de filtros e regras de roteamento dinâmico de eventos baseado em expressões predicativas determinísticas."
domain: automation
status: unverified
source_repo: kreftamarcio/q1-agent-stack@aa7ea733ed4875fce085320d7b533bd724c10377:.agents/skills/q1-agent-stack/modules/automation-dynamic-routing-event-filter-evaluator/SKILL.md
license: MIT
---

# Automation Dynamic Routing Event Filter Evaluator

Avalia regras condicionais sobre os metadados e atributos de payload de eventos recebidos, direcionando o evento para os canais ou serviços inscritos sem acoplamento entre produtores e consumidores.

## 1. Gatilhos de Ativação & Recusa
- **Quando Usar:** Roteamento inteligente de eventos em barramentos corporativos e sistemas de notificações.
- **Quando Recusar:** Roteamento ponto a ponto estático onde o destino é sempre fixo e imutável.

## 2. Contrato de Entrada e Saída (TypeScript / Zod)
```typescript
import { z } from "zod";

export const AutomationDynamicRoutingEventFilterEvaluatorInputSchema = z.object({
  eventEnvelope: z.record(z.unknown()),
  routingRulesList: z.array(z.object({ ruleId: z.string(), conditionExpression: z.string(), targetQueue: z.string() }))
}).strict();

export const AutomationDynamicRoutingEventFilterEvaluatorOutputSchema = z.object({
  matchedTargetQueues: z.array(z.string()),
  evaluatedRulesCount: z.number().int().positive(),
  isRoutedToAtLeastOneTarget: z.boolean()
}).strict();

export type TAutomationDynamicRoutingEventFilterEvaluatorInput = z.infer<typeof AutomationDynamicRoutingEventFilterEvaluatorInputSchema>;
export type TAutomationDynamicRoutingEventFilterEvaluatorOutput = z.infer<typeof AutomationDynamicRoutingEventFilterEvaluatorOutputSchema>;
```

## 3. Procedimento de Execução & Algoritmo
1. Extrai os campos de contexto e carga útil do envelope de evento disponibilizando-os para avaliação.
2. Executa cada expressão predicativa em interpretador seguro sem acesso a ambiente ou comandos globais.
3. Compila a lista de filas e destinos correspondentes a todas as regras cuja condição resultou em verdadeiro.
4. Se nenhuma regra der match, encaminha o evento para a fila de eventos não-roteados (unmatched sink).

## 4. Guardrails & Invariantes de Segurança
Executar as expressões predicativas em ambiente sandbox estrito proibindo eval() dinâmico.
