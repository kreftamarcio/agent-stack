---
name: context-chunk-boundary-semantic-splitter
description: "Divisor semântico de documentos que preserva integridade de sentenças, blocos de código e tabelas markdown."
domain: context
status: unverified
source_repo: sheenabrantleybfl8f-png/ski@ce3c5c2a386bafedd05ab1500a5a18ed8aed3a18:.agents/skills/q1-agent-stack/modules/context-chunk-boundary-semantic-splitter/SKILL.md
license: MIT
---

# Context Chunk Boundary Semantic Splitter

Segmenta textos longos respeitando a estrutura lógica do documento (títulos, funções, listas) em vez de cortar arbitrariamente por contagem bruta de caracteres.

## 1. Gatilhos de Ativação & Recusa
- **Quando Usar:** Ingestão de documentação técnica, manuais de API e especificações de engenharia para bases de conhecimento RAG.
- **Quando Recusar:** Dados colunares tabulares de banco de dados onde cada linha já é uma entidade estruturada unitária.

## 2. Contrato de Entrada e Saída (TypeScript / Zod)
```typescript
import { z } from "zod";

export const ContextChunkBoundarySemanticSplitterInputSchema = z.object({
  rawDocumentMarkdown: z.string(),
  targetChunkSizeTokens: z.number().int().positive().default(512),
  overlapTokens: z.number().int().min(0).default(64)
}).strict();

export const ContextChunkBoundarySemanticSplitterOutputSchema = z.object({
  semanticChunks: z.array(z.object({
    chunkIndex: z.number().int().nonnegative(),
    content: z.string(),
    headingHierarchy: z.array(z.string()),
    tokenCount: z.number().int().positive()
  })),
  totalChunksGenerated: z.number().int().positive()
}).strict();

export type TContextChunkBoundarySemanticSplitterInput = z.infer<typeof ContextChunkBoundarySemanticSplitterInputSchema>;
export type TContextChunkBoundarySemanticSplitterOutput = z.infer<typeof ContextChunkBoundarySemanticSplitterOutputSchema>;
```

## 3. Procedimento de Execução & Algoritmo
1. Analisa a estrutura do documento markdown identificando cabeçalhos (#, ##, ###) e blocos de código com cercas (```).
2. Calcula os pontos de corte ideais respeitando o término de parágrafos e funções completas.
3. Preserva a hierarquia de cabeçalhos ancestrais como prefixo de contexto em cada chunk resultante.
4. Aplica sobreposição controlada (overlap) para manter a continuidade semântica entre blocos adjacentes.

## 4. Guardrails & Invariantes de Segurança
Proibido cortar blocos de código ou tabelas markdown ao meio criando estruturas de sintaxe inválida nos chunks.
