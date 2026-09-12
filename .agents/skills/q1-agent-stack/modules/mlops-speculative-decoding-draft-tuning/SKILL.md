---
name: mlops-speculative-decoding-draft-tuning
description: "Calibração e monitoramento de modelos rascunho (draft models) em decodificação especulativa para redução de TTFT e latência."
domain: mlops
status: unverified
source_repo: sheenabrantleybfl8f-png/ski@1b359a22266ee4cbd73ae6c7d288d726b172d417:.agents/skills/q1-agent-stack/modules/mlops-speculative-decoding-draft-tuning/SKILL.md
license: MIT
---

# Mlops Speculative Decoding Draft Tuning

Mede a taxa média de aceitação de tokens produzidos pelo modelo draft no modelo target e otimiza o número de tokens especulados por passo (gamma).

## 1. Gatilhos de Ativação & Recusa
- **Quando Usar:** Aceleração de inferência de modelos de grande porte onde o custo por token e a latência de decodificação são gargalos.
- **Quando Recusar:** Geração com modelos pequenos onde a latência de invocação do modelo draft supera os ganhos do paralelismo.

## 2. Contrato de Entrada e Saída (TypeScript / Zod)
```typescript
import { z } from "zod";

export const MlopsSpeculativeDecodingDraftTuningInputSchema = z.object({
  draftModelId: z.string(),
  targetModelId: z.string(),
  observedAcceptanceRate: z.number().min(0).max(1)
}).strict();

export const MlopsSpeculativeDecodingDraftTuningOutputSchema = z.object({
  optimalGamma: z.number().int().min(1).max(8),
  effectiveSpeedup: z.number().positive(),
  recommendedAction: z.enum(["KEEP", "REPLACE_DRAFT", "ADJUST_GAMMA"])

}).strict();

export type TMlopsSpeculativeDecodingDraftTuningInput = z.infer<typeof MlopsSpeculativeDecodingDraftTuningInputSchema>;
export type TMlopsSpeculativeDecodingDraftTuningOutput = z.infer<typeof MlopsSpeculativeDecodingDraftTuningOutputSchema>;
```

## 3. Procedimento de Execução & Algoritmo
1. Coleta a taxa empírica de aceitação de tokens do modelo draft.
2. Computa a curva de speedup teórico baseada na relação de latência target/draft.
3. Ajusta o parâmetro gamma para maximizar o throughput efetivo.
4. Se a taxa de aceitação cair abaixo de 50%, sugere alinhamento ou substituição do modelo draft.

## 4. Guardrails & Invariantes de Segurança
Se a taxa de aceitação for inferior a 40%, a decodificação especulativa deve ser desligada automaticamente.
