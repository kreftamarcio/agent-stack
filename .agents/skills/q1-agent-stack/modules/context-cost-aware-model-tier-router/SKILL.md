---
name: context-cost-aware-model-tier-router
description: "Roteamento inteligente de contexto entre modelos de diferentes custos baseado na complexidade inferida da tarefa."
domain: context
status: unverified
source_repo: kreftamarcio/q1-agent-stack@ce3c5c2a386bafedd05ab1500a5a18ed8aed3a18:.agents/skills/q1-agent-stack/modules/context-cost-aware-model-tier-router/SKILL.md
license: MIT
---

# Context Cost Aware Model Tier Router

Analisa o tamanho do contexto e o nível de raciocínio exigido pela tarefa, encaminhando para modelos rápidos (Flash/Mini) ou de raciocínio profundo (Pro/Ultra).

## 1. Gatilhos de Ativação & Recusa
- **Quando Usar:** Otimização de custos FinOps em sistemas que processam milhões de requisições diárias de complexidade heterogênea.
- **Quando Recusar:** Sistemas de missão crítica onde a política exige execução irrestrita no modelo de topo de linha em todas as chamadas.

## 2. Contrato de Entrada e Saída (TypeScript / Zod)
```typescript
import { z } from "zod";

export const ContextCostAwareModelTierRouterInputSchema = z.object({
  taskComplexityIndicators: z.object({
    codeSynthesisRequired: z.boolean(),
    reasoningDepthEstimated: z.number().min(1).max(5),
    contextTokensCount: z.number().int().positive()
  }),
  maxAllowedCostPerCallUsd: z.number().positive().default(0.05)
}).strict();

export const ContextCostAwareModelTierRouterOutputSchema = z.object({
  selectedModelTier: z.enum(["FAST_LIGHTWEIGHT", "BALANCED_STANDARD", "REASONING_FLAGSHIP"]),
  estimatedCostUsd: z.number().nonnegative(),
  routingConfidence: z.number().min(0).max(1)
}).strict();

export type TContextCostAwareModelTierRouterInput = z.infer<typeof ContextCostAwareModelTierRouterInputSchema>;
export type TContextCostAwareModelTierRouterOutput = z.infer<typeof ContextCostAwareModelTierRouterOutputSchema>;
```

## 3. Procedimento de Execução & Algoritmo
1. Avalia se a tarefa exige síntese de código avançada ou apenas sumarização e extração de dados.
2. Mede o volume de tokens de contexto que serão faturados na chamada.
3. Calcula a matriz de custo-benefício comparando os tiers de modelos disponíveis.
4. Seleciona o modelo ideal garantindo que o custo projetado respeite o teto orçamentário configurado.

## 4. Guardrails & Invariantes de Segurança
Tarefas que envolvam criptografia, segurança ou auditoria formal devem ser roteadas obrigatoriamente para o tier de topo de linha.
