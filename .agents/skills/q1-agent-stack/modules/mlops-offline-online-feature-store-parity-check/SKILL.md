---
name: mlops-offline-online-feature-store-parity-check
description: "Verificação contínua de paridade estatística de features entre banco offline analítico e cache online de inferência de baixa latência."
domain: mlops
status: unverified
source_repo: sheenabrantleybfl8f-png/ski@1b359a22266ee4cbd73ae6c7d288d726b172d417:.agents/skills/q1-agent-stack/modules/mlops-offline-online-feature-store-parity-check/SKILL.md
license: MIT
---

# Mlops Offline Online Feature Store Parity Check

Compara os valores das mesmas chaves de entidades nos dois repositórios para detectar discrepâncias causadas por atrasos de sincronização.

## 1. Gatilhos de Ativação & Recusa
- **Quando Usar:** Auditoria diária de integridade de feature stores de produção (Feast, Hopsworks).
- **Quando Recusar:** Sistemas que utilizam apenas armazenamento unificado em memória.

## 2. Contrato de Entrada e Saída (TypeScript / Zod)
```typescript
import { z } from "zod";

export const MlopsOfflineOnlineFeatureStoreParityCheckInputSchema = z.object({
  sampleEntityIds: z.array(z.string()).min(10),
  toleranceThresholdPercent: z.number().min(0).max(5).default(0.1)
}).strict();

export const MlopsOfflineOnlineFeatureStoreParityCheckOutputSchema = z.object({
  discrepantKeysCount: z.number().int().nonnegative(),
  parityPercentage: z.number().min(0).max(100),
  isParityMaintained: z.boolean()
}).strict();

export type TMlopsOfflineOnlineFeatureStoreParityCheckInput = z.infer<typeof MlopsOfflineOnlineFeatureStoreParityCheckInputSchema>;
export type TMlopsOfflineOnlineFeatureStoreParityCheckOutput = z.infer<typeof MlopsOfflineOnlineFeatureStoreParityCheckOutputSchema>;
```

## 3. Procedimento de Execução & Algoritmo
1. Amostra N entidades representativas no banco offline.
2. Consulta os valores correspondentes no cache online de baixa latência.
3. Calcula a diferença relativa de valor entre cada par de features.
4. Se a discrepância exceder a tolerância permitida, emite alerta de dessincronia.

## 4. Guardrails & Invariantes de Segurança
Se a paridade cair abaixo de 99.5%, o pipeline de sincronização é colocado em estado de alerta com re-sincronização forçada.
