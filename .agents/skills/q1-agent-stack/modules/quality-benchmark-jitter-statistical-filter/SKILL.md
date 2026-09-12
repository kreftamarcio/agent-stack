---
name: quality-benchmark-jitter-statistical-filter
description: "Filtragem estatística de ruído e cálculo de desvio padrão e intervalo de confiança em benchmarks de código."
domain: quality
status: unverified
source_repo: sheenabrantleybfl8f-png/ski@01bf1d9429af47e19301926412b9672b1ba8a751:.agents/skills/q1-agent-stack/modules/quality-benchmark-jitter-statistical-filter/SKILL.md
license: MIT
---

# Quality Benchmark Jitter Statistical Filter

Executa medições de desempenho descartando as fases de aquecimento (warmup) e outliers extremos, calculando a média e desvio padrão com intervalo de confiança de 99%.

## 1. Gatilhos de Ativação & Recusa
- **Quando Usar:** Testes de performance de bibliotecas de baixo nível, algoritmos numéricos e parsers.
- **Quando Recusar:** Testes funcionais que avaliam apenas corretude e não tempo de CPU.

## 2. Contrato de Entrada e Saída (TypeScript / Zod)
```typescript
import { z } from "zod";

export const QualityBenchmarkJitterStatisticalFilterInputSchema = z.object({
  executionSamplesMs: z.array(z.number()),
  warmupIterationsCount: z.number().int().positive().default(5),
  outlierZScoreThreshold: z.number().positive().default(3.0)
}).strict();

export const QualityBenchmarkJitterStatisticalFilterOutputSchema = z.object({
  cleanMeanMs: z.number().positive(),
  standardDeviationMs: z.number().nonnegative(),
  confidenceInterval99Percent: z.tuple([z.number(), z.number()]),
  outliersDiscardedCount: z.number().int().nonnegative()
}).strict();

export type TQualityBenchmarkJitterStatisticalFilterInput = z.infer<typeof QualityBenchmarkJitterStatisticalFilterInputSchema>;
export type TQualityBenchmarkJitterStatisticalFilterOutput = z.infer<typeof QualityBenchmarkJitterStatisticalFilterOutputSchema>;
```

## 3. Procedimento de Execução & Algoritmo
1. Descarta os dados coletados durante as iterações iniciais de aquecimento da VM/JIT.
2. Calcula o Z-score de cada amostra identificando perturbações causadas por ruído do sistema operacional.
3. Remove os valores anômalos que ultrapassarem o teto estatístico configurado.
4. Computa a média limpa e o intervalo de confiança representativo do desempenho real.

## 4. Guardrails & Invariantes de Segurança
Rejeitar benchmarks que apresentem coeficiente de variação superior a 10% exigindo reexecução.
