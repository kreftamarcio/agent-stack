---
name: agents-confidence-calibrated-fallback-router
description: "Roteamento adaptativo para modelos de maior capacidade ou humanos com base no escore de calibração de confiança."
domain: agents
status: unverified
source_repo: kreftamarcio/q1-agent-stack@6194e521c5cbc26dfbc4534fd4b9df35bb8e1cd3:.agents/skills/q1-agent-stack/modules/agents-confidence-calibrated-fallback-router/SKILL.md
license: MIT
---

# Agents Confidence Calibrated Fallback Router

Avalia a certeza epistemológica do agente na resposta gerada (via logprob, autoavaliação ou concordância de ensemble), escalando a tarefa para um modelo maior ou operador humano quando a incerteza for elevada.

## 1. Gatilhos de Ativação & Recusa
- **Quando Usar:** Triagem de tickets de atendimento, classificação de riscos jurídicos e tomada de decisões diagnósticas.
- **Quando Recusar:** Tarefas criativas ou de brainstorming onde variabilidade e incerteza sejam características esperadas.

## 2. Contrato de Entrada e Saída (TypeScript / Zod)
```typescript
import { z } from "zod";

export const AgentsConfidenceCalibratedFallbackRouterInputSchema = z.object({
  taskType: z.string(),
  measuredConfidenceScore: z.number().min(0).max(1),
  minimumConfidenceThreshold: z.number().min(0).max(1).default(0.85)
}).strict();

export const AgentsConfidenceCalibratedFallbackRouterOutputSchema = z.object({
  routingDecision: z.enum(['DIRECT_EXECUTION', 'UPGRADE_MODEL', 'ESCALATE_HUMAN']),
  rationale: z.string()
}).strict();

export type TAgentsConfidenceCalibratedFallbackRouterInput = z.infer<typeof AgentsConfidenceCalibratedFallbackRouterInputSchema>;
export type TAgentsConfidenceCalibratedFallbackRouterOutput = z.infer<typeof AgentsConfidenceCalibratedFallbackRouterOutputSchema>;
```

## 3. Procedimento de Execução & Algoritmo
1. Mede o escore de confiança da resposta através de amostragem múltipla ou probabilidades dos tokens gerados.
2. Compara a métrica obtida contra o limiar de criticidade estipulado para a classe de tarefa em execução.
3. Se a confiança for alta, libera a resposta diretamente para o fluxo de saída da aplicação.
4. Se a confiança for marginal ou baixa, encaminha a requisição para o nível superior de suporte.

## 4. Guardrails & Invariantes de Segurança
Definir limiares de confiança mais rigorosos para tarefas que envolvam transações financeiras ou segurança de dados.
