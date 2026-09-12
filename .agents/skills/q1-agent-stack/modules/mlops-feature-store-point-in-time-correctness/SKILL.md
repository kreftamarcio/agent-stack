---
name: mlops-feature-store-point-in-time-correctness
description: "Junção temporal pontual (ASOF joins) em feature stores evitando vazamento de dados futuros (data leakage) entre features offline e online."
domain: mlops
status: unverified
source_repo: kreftamarcio/q1-agent-stack@1b359a22266ee4cbd73ae6c7d288d726b172d417:.agents/skills/q1-agent-stack/modules/mlops-feature-store-point-in-time-correctness/SKILL.md
license: MIT
---

# Mlops Feature Store Point In Time Correctness

Garante que ao treinar modelos supervisionados, as features computadas correspondam estritamente ao estado exato do mundo no momento em que a observação ocorreu.

## 1. Gatilhos de Ativação & Recusa
- **Quando Usar:** Criação de datasets de treinamento para modelos de fraude, crédito, churn e previsão de séries temporais.
- **Quando Recusar:** Sistemas de busca estática onde atributos são imutáveis ao longo do tempo.

## 2. Contrato de Entrada e Saída (TypeScript / Zod)
```typescript
import { z } from "zod";

export const MlopsFeatureStorePointInTimeCorrectnessInputSchema = z.object({
  entityId: z.string(),
  eventTimestamp: z.string().datetime(),
  featureTable: z.string(),
  maxLookbackMs: z.number().int().positive().default(86400000)
}).strict();

export const MlopsFeatureStorePointInTimeCorrectnessOutputSchema = z.object({
  joinedFeatures: z.record(z.any()),
  featureTimestamp: z.string().datetime(),
  leakagePrevented: z.boolean()
}).strict();

export type TMlopsFeatureStorePointInTimeCorrectnessInput = z.infer<typeof MlopsFeatureStorePointInTimeCorrectnessInputSchema>;
export type TMlopsFeatureStorePointInTimeCorrectnessOutput = z.infer<typeof MlopsFeatureStorePointInTimeCorrectnessOutputSchema>;
```

## 3. Procedimento de Execução & Algoritmo
1. Localiza a observação e seu timestamp exato de corte (cutoff).
2. Executa busca regressiva (ASOF join) na tabela histórica de features por timestamp <= eventTimestamp.
3. Descarta qualquer registro de feature gravado após o timestamp da observação.
4. Retorna o vetor de features auditado.

## 4. Guardrails & Invariantes de Segurança
Proibido utilizar features com timestamps posteriores ao evento alvo sob qualquer pretexto.
