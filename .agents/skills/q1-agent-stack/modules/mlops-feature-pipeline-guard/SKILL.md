---
name: mlops-feature-pipeline-guard
description: Governança de Feature Store online/offline com point-in-time correctness, orquestração de DAGs de ML, monitoramento de data drift e roteamento dinâmico de LLMs.
category: "Data, ML & Research"
---

# Q1 Skill: MLOps & Feature Pipeline Guard

## 1. Visão Geral
Assegura a integridade de dados e modelos ao longo do ciclo de vida de IA: desde a ingestão e feature store com correção temporal até o monitoramento contínuo de drift e roteamento de modelos por custo/latência.

## 2. Princípios Fundamentais
1. **Point-in-Time Correctness:**
   - Previne data leakage garantindo que features históricas em tempo de treino correspondam exatamente ao estado no timestamp da predição.
2. **Orquestração de DAGs com Caching:**
   - Execução determinística de pipelines via DAGs com checkpoints intermediários e invalidação inteligente de cache.
3. **Detecção Ativa de Drift:**
   - Monitoramento contínuo de alterações na distribuição estatística de features de entrada e saídas de modelos.
4. **Roteamento Inteligente de LLMs:**
   - Avaliação da complexidade da tarefa e restrições de SLA para despachar a chamada ao modelo com a melhor relação performance/custo (Gemini 3.1 Pro, Opus, Flash).

## 3. Schema de Roteamento de Modelo (Zod)
```typescript
import { z } from "zod";

export const ModelRoutePolicySchema = z.object({
  taskComplexity: z.enum(["low", "medium", "high", "critical"]),
  maxLatencyMs: z.number().positive(),
  maxBudgetUsd: z.number().positive(),
  preferredProvider: z.enum(["google", "anthropic", "openai", "local"]),
  selectedModel: z.string(),
  fallbackChain: z.array(z.string()),
});
```

## 4. Pacotes Monorepo Conectados
- [`@q1digital/feature-store`](packages/mlops/feature-store)
- [`@q1digital/pipeline-orchestrator`](packages/mlops/pipeline-orchestrator)
- [`@q1digital/model-monitor`](packages/mlops/model-monitor)
- [`@q1digital/model-router`](packages/mlops/model-router)
- [`@q1digital/experiment-tracker`](packages/mlops/experiment-tracker)



## Validação da skill
1. Point-in-time correctness impede vazamento de dados futuros no cálculo de features.
2. Detecção de data drift dispara alerta ao exceder limiar de divergência estatística.
3. Evolução de schema da feature store bloqueia remoção de colunas com quebra de contrato.


## Quando usar (Triggers de Ativação)
- Ative esta skill quando a tarefa envolver orquestração, auditoria ou governança de mlops-feature-pipeline-guard.
- Utilize em fluxos de execução autônoma onde garantias determinísticas e fail-closed forem obrigatórias.
