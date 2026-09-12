---
name: anti-hallucination-hallucination-rate-benchmark-evaluator
description: "Avaliador contínuo de taxa de alucinação de modelos e pipelines de RAG contra suites de benchmark fechadas com ground truth."
domain: anti-hallucination
status: unverified
source_repo: sheenabrantleybfl8f-png/ski@f4f8be29b129502aecb8624940530915f04c380f:.agents/skills/q1-agent-stack/modules/anti-hallucination-hallucination-rate-benchmark-evaluator/SKILL.md
license: MIT
---

# Anti Hallucination Hallucination Rate Benchmark Evaluator

Executa bateria padronizada de perguntas com respostas auditadas e calcula precisão factual, revocação e taxa de alucinação.

## 1. Gatilhos de Ativação & Recusa
- **Quando Usar:** Avaliação pré-deploy de novos modelos, mudanças de prompt de sistema e atualizações de embedding.
- **Quando Recusar:** Monitoramento em produção de consultas de usuários abertas sem gabarito conhecido.

## 2. Contrato de Entrada e Saída (TypeScript / Zod)
```typescript
import { z } from "zod";

export const AntiHallucinationHallucinationRateBenchmarkEvaluatorInputSchema = z.object({
  testResults: z.array(z.object({
    testId: z.string(),
    isCorrect: z.boolean(),
    hallucinationDetected: z.boolean()
  })).min(10)
}).strict();

export const AntiHallucinationHallucinationRateBenchmarkEvaluatorOutputSchema = z.object({
  hallucinationRate: z.number().min(0).max(100),
  accuracyRate: z.number().min(0).max(100),
  meetsProductionThreshold: z.boolean(),
  totalEvaluated: z.number().int().positive()
}).strict();

export type TAntiHallucinationHallucinationRateBenchmarkEvaluatorInput = z.infer<typeof AntiHallucinationHallucinationRateBenchmarkEvaluatorInputSchema>;
export type TAntiHallucinationHallucinationRateBenchmarkEvaluatorOutput = z.infer<typeof AntiHallucinationHallucinationRateBenchmarkEvaluatorOutputSchema>;
```

## 3. Procedimento de Execução & Algoritmo
1. Consolida resultados de execução dos casos de teste do benchmark.
2. Computa percentual de respostas com alucinações detectadas.
3. Compara a taxa observada com o SLA de produção (ex: taxa < 2.0%).
4. Emite relatório formal de aptidão para release.

## 4. Guardrails & Invariantes de Segurança
Modelos ou prompts com taxa de alucinação acima do teto estrito de produção têm seu release reprovado automaticamente.
