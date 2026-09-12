---
name: quality-semantic-ast-diff-regression-checker
description: "Análise semântica de diffs baseada em árvore sintática ignorando alterações cosméticas de espaçamento."
domain: quality
status: unverified
source_repo: sheenabrantleybfl8f-png/ski@01bf1d9429af47e19301926412b9672b1ba8a751:.agents/skills/q1-agent-stack/modules/quality-semantic-ast-diff-regression-checker/SKILL.md
license: MIT
---

# Quality Semantic Ast Diff Regression Checker

Compara alterações de código utilizando AST para verificar se uma mudança foi puramente cosmética (renomeação local, formatação, comentários) ou se alterou o fluxo semântico de controle.

## 1. Gatilhos de Ativação & Recusa
- **Quando Usar:** Auditoria de commits de limpeza de código, esteiras de formatação automática e revisões arquiteturais.
- **Quando Recusar:** Verificação de conformidade de guias de estilo visual onde formatação é o objetivo primário.

## 2. Contrato de Entrada e Saída (TypeScript / Zod)
```typescript
import { z } from "zod";

export const QualitySemanticAstDiffRegressionCheckerInputSchema = z.object({
  originalCode: z.string(),
  modifiedCode: z.string(),
  language: z.enum(["TYPESCRIPT", "JAVASCRIPT", "PYTHON"])
}).strict();

export const QualitySemanticAstDiffRegressionCheckerOutputSchema = z.object({
  isSemanticallyIdentical: z.boolean(),
  structuralChangesCount: z.number().int().nonnegative(),
  semanticChangeDescription: z.string()
}).strict();

export type TQualitySemanticAstDiffRegressionCheckerInput = z.infer<typeof QualitySemanticAstDiffRegressionCheckerInputSchema>;
export type TQualitySemanticAstDiffRegressionCheckerOutput = z.infer<typeof QualitySemanticAstDiffRegressionCheckerOutputSchema>;
```

## 3. Procedimento de Execução & Algoritmo
1. Gera a árvore sintática abstrata das duas versões do código-fonte.
2. Remove nós de comentários, espaços em branco e identificadores renomeados internamente.
3. Compara a equivalência da lógica estrutural dos blocos, condicionais e retornos.
4. Emite atestado de preservação de comportamento quando o AST for semanticamente idêntico.

## 4. Guardrails & Invariantes de Segurança
Exigir execução de suíte de testes de regressão mesmo quando o AST for considerado equivalente.
