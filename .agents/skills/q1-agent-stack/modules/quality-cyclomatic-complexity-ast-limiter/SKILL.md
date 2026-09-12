---
name: quality-cyclomatic-complexity-ast-limiter
description: "Medição e imposição de limites de complexidade ciclomática e cognitiva através de análise de AST."
domain: quality
status: unverified
source_repo: sheenabrantleybfl8f-png/ski@01bf1d9429af47e19301926412b9672b1ba8a751:.agents/skills/q1-agent-stack/modules/quality-cyclomatic-complexity-ast-limiter/SKILL.md
license: MIT
---

# Quality Cyclomatic Complexity Ast Limiter

Percorre a árvore sintática de funções e métodos calculando o número de caminhos de execução linearmente independentes, bloqueando funções que excedam o limiar de manutenibilidade.

## 1. Gatilhos de Ativação & Recusa
- **Quando Usar:** Pipelines de qualidade estática (linters), portões de aceitação de PR e auditorias de refatoração.
- **Quando Recusar:** Tabelas de roteamento declarativas simples geradas automaticamente por código.

## 2. Contrato de Entrada e Saída (TypeScript / Zod)
```typescript
import { z } from "zod";

export const QualityCyclomaticComplexityAstLimiterInputSchema = z.object({
  sourceCodeContent: z.string(),
  maxCyclomaticComplexityThreshold: z.number().int().positive().default(10)
}).strict();

export const QualityCyclomaticComplexityAstLimiterOutputSchema = z.object({
  highestComplexityValue: z.number().int().positive(),
  offendingFunctions: z.array(z.object({
    functionName: z.string(),
    complexity: z.number(),
    line: z.number()
  })),
  passQualityGate: z.boolean()
}).strict();

export type TQualityCyclomaticComplexityAstLimiterInput = z.infer<typeof QualityCyclomaticComplexityAstLimiterInputSchema>;
export type TQualityCyclomaticComplexityAstLimiterOutput = z.infer<typeof QualityCyclomaticComplexityAstLimiterOutputSchema>;
```

## 3. Procedimento de Execução & Algoritmo
1. Analisa a sintaxe do arquivo de código gerando a árvore sintática abstrata correspondente.
2. Identifica nós de decisão condicional (if, else if, while, for, case, operadores ternários e lógicos).
3. Calcula a pontuação ciclomática somando os pontos de bifurcação do fluxo.
4. Sinaliza as funções que excederem o limite recomendando a quebra em funções menores e coesas.

## 4. Guardrails & Invariantes de Segurança
Funções com complexidade ciclomática superior a 15 devem ser rejeitadas sumariamente no portão de CI.
