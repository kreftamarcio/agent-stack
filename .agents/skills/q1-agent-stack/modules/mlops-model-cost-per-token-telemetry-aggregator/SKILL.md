---
name: mlops-model-cost-per-token-telemetry-aggregator
description: "Agregação de telemetria contínua de custo financeiro por token e uso de VRAM atribuído por tenant, modelo e caso de uso."
domain: mlops
status: unverified
source_repo: sheenabrantleybfl8f-png/ski@1b359a22266ee4cbd73ae6c7d288d726b172d417:.agents/skills/q1-agent-stack/modules/mlops-model-cost-per-token-telemetry-aggregator/SKILL.md
license: MIT
---

# Mlops Model Cost Per Token Telemetry Aggregator

Mede consumo de tokens de entrada e saída, tempo de GPU e custo de computação para auditoria financeira e billing de IA.

## 1. Gatilhos de Ativação & Recusa
- **Quando Usar:** FinOps de IA, alocação de centros de custo e cobrança de serviços baseados em modelos de linguagem.
- **Quando Recusar:** Projetos acadêmicos sem cobrança de custos ou controle orçamentário.

## 2. Contrato de Entrada e Saída (TypeScript / Zod)
```typescript
import { z } from "zod";

export const MlopsModelCostPerTokenTelemetryAggregatorInputSchema = z.object({
  promptTokens: z.number().int().nonnegative(),
  completionTokens: z.number().int().nonnegative(),
  gpuDurationMs: z.number().nonnegative(),
  costPerMillionInputTokens: z.number().positive(),
  costPerMillionOutputTokens: z.number().positive()
}).strict();

export const MlopsModelCostPerTokenTelemetryAggregatorOutputSchema = z.object({
  totalCostUsd: z.number().nonnegative(),
  costPerTokenAverage: z.number().nonnegative(),
  budgetExceeded: z.boolean()
}).strict();

export type TMlopsModelCostPerTokenTelemetryAggregatorInput = z.infer<typeof MlopsModelCostPerTokenTelemetryAggregatorInputSchema>;
export type TMlopsModelCostPerTokenTelemetryAggregatorOutput = z.infer<typeof MlopsModelCostPerTokenTelemetryAggregatorOutputSchema>;
```

## 3. Procedimento de Execução & Algoritmo
1. Multiplica a quantidade de tokens consumidos pelas tarifas contratuais de entrada e saída.
2. Adiciona o custo rateado de infraestrutura de hardware pelo tempo de ocupação da GPU.
3. Consolida o valor total em dólares.
4. Verifica se a conta do tenant atingiu o teto de orçamento mensal.

## 4. Guardrails & Invariantes de Segurança
Tenants que excederem a cota financeira devem sofrer corte ou downgrade imediato para modelo econômico.
