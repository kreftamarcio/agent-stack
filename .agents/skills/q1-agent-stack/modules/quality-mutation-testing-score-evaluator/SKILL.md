---
name: quality-mutation-testing-score-evaluator
description: "Avaliação da eficácia da suíte de testes injetando mutantes sintéticos no código-fonte para medir taxa de extermínio."
domain: quality
status: unverified
source_repo: kreftamarcio/q1-agent-stack@01bf1d9429af47e19301926412b9672b1ba8a751:.agents/skills/q1-agent-stack/modules/quality-mutation-testing-score-evaluator/SKILL.md
license: MIT
---

# Quality Mutation Testing Score Evaluator

Muta operadores lógicos, relacionais e chamadas de método para verificar se a suíte de testes atual falha ao detectar o código quebrado, calculando o Mutation Score Indicator (MSI).

## 1. Gatilhos de Ativação & Recusa
- **Quando Usar:** Avaliação de qualidade profunda de suítes de testes que já atingiram alta cobertura de linhas mas carecem de asserções assertivas.
- **Quando Recusar:** Códigos legados sem cobertura mínima ou projetos com tempo de build excessivamente alto sem cache incremental.

## 2. Contrato de Entrada e Saída (TypeScript / Zod)
```typescript
import { z } from "zod";

export const QualityMutationTestingScoreEvaluatorInputSchema = z.object({
  targetSourceFile: z.string(),
  testSuiteCommand: z.string(),
  minimumKillThresholdPercent: z.number().min(0).max(100).default(80)
}).strict();

export const QualityMutationTestingScoreEvaluatorOutputSchema = z.object({
  mutationScorePercent: z.number().min(0).max(100),
  killedMutantsCount: z.number().int().nonnegative(),
  survivedMutants: z.array(z.object({ mutantId: z.string(), diff: z.string() })),
  thresholdSatisfied: z.boolean()
}).strict();

export type TQualityMutationTestingScoreEvaluatorInput = z.infer<typeof QualityMutationTestingScoreEvaluatorInputSchema>;
export type TQualityMutationTestingScoreEvaluatorOutput = z.infer<typeof QualityMutationTestingScoreEvaluatorOutputSchema>;
```

## 3. Procedimento de Execução & Algoritmo
1. Gera a árvore sintática abstrata (AST) do arquivo alvo e mapeia pontos viáveis de mutação.
2. Injeta mutações sintáticas controladas gerando versões mutantes isoladas.
3. Executa a suíte de testes contra cada mutante compilado.
4. Computa o índice MSI dividindo os mutantes mortos pelo total de mutantes gerados.

## 4. Guardrails & Invariantes de Segurança
Interromper imediatamente a execução do mutante se ultrapassar 2x o tempo normal de execução dos testes (timeout de loop infinito).
