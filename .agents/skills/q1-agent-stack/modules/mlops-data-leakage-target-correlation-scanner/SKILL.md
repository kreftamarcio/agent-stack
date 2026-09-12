---
name: mlops-data-leakage-target-correlation-scanner
description: "Scanner de vazamento de dados pré-treino que detecta correlações anômalas e mutual information espúria entre features e variável alvo."
domain: mlops
status: unverified
source_repo: kreftamarcio/q1-agent-stack@1b359a22266ee4cbd73ae6c7d288d726b172d417:.agents/skills/q1-agent-stack/modules/mlops-data-leakage-target-correlation-scanner/SKILL.md
license: MIT
---

# Mlops Data Leakage Target Correlation Scanner

Identifica colunas que contêm informação futura ou proxies perfeitos da variável alvo que mascaram a generalização real do modelo.

## 1. Gatilhos de Ativação & Recusa
- **Quando Usar:** Fase de preparação de dados antes de treinar qualquer modelo preditivo supervisionado.
- **Quando Recusar:** Modelos não supervisionados de agrupamento ou redução de dimensionalidade sem rótulos.

## 2. Contrato de Entrada e Saída (TypeScript / Zod)
```typescript
import { z } from "zod";

export const MlopsDataLeakageTargetCorrelationScannerInputSchema = z.object({
  featureTargetCorrelations: z.record(z.number().min(-1).max(1)),
  maxSuspiciousCorrelation: z.number().min(0.9).max(1.0).default(0.98)
}).strict();

export const MlopsDataLeakageTargetCorrelationScannerOutputSchema = z.object({
  leakedFeatures: z.array(z.string()),
  hasDataLeakage: z.boolean(),
  recommendedActions: z.array(z.string())
}).strict();

export type TMlopsDataLeakageTargetCorrelationScannerInput = z.infer<typeof MlopsDataLeakageTargetCorrelationScannerInputSchema>;
export type TMlopsDataLeakageTargetCorrelationScannerOutput = z.infer<typeof MlopsDataLeakageTargetCorrelationScannerOutputSchema>;
```

## 3. Procedimento de Execução & Algoritmo
1. Calcula a correlação de Pearson, Spearman ou Information Value entre cada feature e o target.
2. Sinaliza variáveis cujo poder preditivo seja anormalmente perfeito (|r| > maxSuspiciousCorrelation).
3. Inspeciona a semântica da coluna para atestar se é preenchida após o evento acontecer.
4. Remove automaticamente a feature contaminada da matriz de treino.

## 4. Guardrails & Invariantes de Segurança
Variáveis com correlação suspeita acima do threshold de vazamento devem ser expurgadas da base de modelagem.
