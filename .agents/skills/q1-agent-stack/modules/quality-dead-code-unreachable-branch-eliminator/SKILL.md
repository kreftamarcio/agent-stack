---
name: quality-dead-code-unreachable-branch-eliminator
description: "Detecção e eliminação de branches inatingíveis e código morto com análise estática de fluxo de controle."
domain: quality
status: unverified
source_repo: kreftamarcio/q1-agent-stack@01bf1d9429af47e19301926412b9672b1ba8a751:.agents/skills/q1-agent-stack/modules/quality-dead-code-unreachable-branch-eliminator/SKILL.md
license: MIT
---

# Quality Dead Code Unreachable Branch Eliminator

Analisa o grafo de fluxo de controle (CFG) identificando blocos de código que jamais podem ser executados devido a condições estaticamente impossíveis ou retornos antecipados.

## 1. Gatilhos de Ativação & Recusa
- **Quando Usar:** Limpeza de bases de código legadas, refatoração de código com flags depreciadas e auditorias de qualidade.
- **Quando Recusar:** Código que utiliza metaprogramação dinâmica ou reflexão em tempo de execução.

## 2. Contrato de Entrada e Saída (TypeScript / Zod)
```typescript
import { z } from "zod";

export const QualityDeadCodeUnreachableBranchEliminatorInputSchema = z.object({
  targetFilePath: z.string(),
  abstractSyntaxTreeJson: z.unknown()
}).strict();

export const QualityDeadCodeUnreachableBranchEliminatorOutputSchema = z.object({
  deadCodeDetected: z.boolean(),
  unreachableSegments: z.array(z.object({
    startLine: z.number(),
    endLine: z.number(),
    reason: z.string()
  })),
  optimizedSizeReductionBytes: z.number().int().nonnegative()
}).strict();

export type TQualityDeadCodeUnreachableBranchEliminatorInput = z.infer<typeof QualityDeadCodeUnreachableBranchEliminatorInputSchema>;
export type TQualityDeadCodeUnreachableBranchEliminatorOutput = z.infer<typeof QualityDeadCodeUnreachableBranchEliminatorOutputSchema>;
```

## 3. Procedimento de Execução & Algoritmo
1. Constrói o grafo de fluxo de controle a partir dos blocos básicos do código.
2. Executa algoritmo de busca em profundidade a partir dos pontos de entrada do programa.
3. Identifica nós do grafo sem conectividade a partir da raiz (código inatingível).
4. Gera relatório de remoção e patches sugeridos de exclusão limpa sem impacto comportamental.

## 4. Guardrails & Invariantes de Segurança
Verificar se métodos marcados como inalcançáveis não são instanciados por reflexão ou injeção de dependência.
