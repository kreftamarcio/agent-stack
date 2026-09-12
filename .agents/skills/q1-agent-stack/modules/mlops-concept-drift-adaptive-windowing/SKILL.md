---
name: mlops-concept-drift-adaptive-windowing
description: "Detecção adaptativa de desvio de conceito (Concept Drift) em fluxos contínuos de dados usando o algoritmo ADWIN."
domain: mlops
status: unverified
source_repo: sheenabrantleybfl8f-png/ski@1b359a22266ee4cbd73ae6c7d288d726b172d417:.agents/skills/q1-agent-stack/modules/mlops-concept-drift-adaptive-windowing/SKILL.md
license: MIT
---

# Mlops Concept Drift Adaptive Windowing

Ajusta dinamicamente a janela de amostragem temporal e detecta mudanças na taxa de erro ou relação de features quando a média de duas subjanelas diverge.

## 1. Gatilhos de Ativação & Recusa
- **Quando Usar:** Streaming de predições e monitoramento de performance com rótulos atrasados em tempo real.
- **Quando Recusar:** Processamentos pontuais estáticos em lote com janelas fixas pré-definidas.

## 2. Contrato de Entrada e Saída (TypeScript / Zod)
```typescript
import { z } from "zod";

export const MlopsConceptDriftAdaptiveWindowingInputSchema = z.object({
  streamErrorValues: z.array(z.number().min(0).max(1)),
  confidenceDelta: z.number().min(0.0001).max(0.1).default(0.002)
}).strict();

export const MlopsConceptDriftAdaptiveWindowingOutputSchema = z.object({
  driftDetected: z.boolean(),
  windowSize: z.number().int().positive(),
  meanBefore: z.number(),
  meanAfter: z.number()
}).strict();

export type TMlopsConceptDriftAdaptiveWindowingInput = z.infer<typeof MlopsConceptDriftAdaptiveWindowingInputSchema>;
export type TMlopsConceptDriftAdaptiveWindowingOutput = z.infer<typeof MlopsConceptDriftAdaptiveWindowingOutputSchema>;
```

## 3. Procedimento de Execução & Algoritmo
1. Adiciona novos valores de perda/erro à cauda da janela adaptativa.
2. Testa iterativamente todos os cortes possíveis da janela em duas subjanelas W0 e W1.
3. Se a diferença de médias exceder o threshold derivado do limitante de Hoeffding, declara drift.
4. Remove elementos obsoletos de W0 e encolhe a janela.

## 4. Guardrails & Invariantes de Segurança
Detectado o drift de conceito, o modelo em produção deve acionar fallback para modelo robusto ou re-treinamento emergencial.
