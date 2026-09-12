---
name: rag-multi-query-expansion-perspective-fusion
description: "Geração de múltiplas perspectivas de uma consulta para contornar vieses léxicos e cobrir sinônimos."
domain: rag
status: unverified
source_repo: kreftamarcio/q1-agent-stack@c26ff92058c4914ea9596df541685357a924a98d:.agents/skills/q1-agent-stack/modules/rag-multi-query-expansion-perspective-fusion/SKILL.md
license: MIT
---

# Rag Multi Query Expansion Perspective Fusion

Gera de 3 a 5 reformulações semânticas da mesma consulta sob ângulos complementares, executando busca para cada uma e unificando resultados desduplicados.

## 1. Gatilhos de Ativação & Recusa
- **Quando Usar:** Consultas curtas ou ambíguas em que a terminologia utilizada pelo usuário pode diferir da documentação oficial.
- **Quando Recusar:** Consultas contendo hash SHA-256 ou identificadores unívocos onde sinônimos não existem.

## 2. Contrato de Entrada e Saída (TypeScript / Zod)
```typescript
import { z } from "zod";

export const RagMultiQueryExpansionPerspectiveFusionInputSchema = z.object({
  baseQuery: z.string(),
  expansionCount: z.number().int().min(2).max(5).default(3)
}).strict();

export const RagMultiQueryExpansionPerspectiveFusionOutputSchema = z.object({
  generatedQueries: z.array(z.string()).min(2),
  fusedResultsCount: z.number().int().positive(),
  expansionQualityScore: z.number().min(0).max(1)
}).strict();

export type TRagMultiQueryExpansionPerspectiveFusionInput = z.infer<typeof RagMultiQueryExpansionPerspectiveFusionInputSchema>;
export type TRagMultiQueryExpansionPerspectiveFusionOutput = z.infer<typeof RagMultiQueryExpansionPerspectiveFusionOutputSchema>;
```

## 3. Procedimento de Execução & Algoritmo
1. Submete a consulta base a um prompt de expansão gerando variações sintáticas e de jargão técnico.
2. Valida que todas as variações preservam a intenção semântica central original.
3. Dispara a busca vetorial e léxica para cada uma das consultas expandidas.
4. Consolida e desduplica o conjunto unificado de documentos recuperados via RRF.

## 4. Guardrails & Invariantes de Segurança
Variações que alterem o sentido ou introduzam entidades não solicitadas pelo usuário devem ser filtradas.
