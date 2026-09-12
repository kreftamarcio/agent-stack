---
name: rag-table-aware-semantic-chunker
description: "Segmentador especializado em tabelas markdown e CSV preservando cabeçalhos de coluna e associações de células."
domain: rag
status: unverified
source_repo: sheenabrantleybfl8f-png/ski@c26ff92058c4914ea9596df541685357a924a98d:.agents/skills/q1-agent-stack/modules/rag-table-aware-semantic-chunker/SKILL.md
license: MIT
---

# Rag Table Aware Semantic Chunker

Evita o truncamento de linhas de tabelas no meio de chunks, replicando os cabeçalhos de coluna em cada fatia e gerando descrições verbais de cada célula.

## 1. Gatilhos de Ativação & Recusa
- **Quando Usar:** Ingestão de relatórios contábeis, planilhas orçamentárias, especificações técnicas tabulares e catálogos de produtos.
- **Quando Recusar:** Arquivos de código-fonte puro ou prosa narrativa contínua sem estruturas de tabela.

## 2. Contrato de Entrada e Saída (TypeScript / Zod)
```typescript
import { z } from "zod";

export const RagTableAwareSemanticChunkerInputSchema = z.object({
  rawTableContent: z.string(),
  tableFormat: z.enum(["MARKDOWN", "CSV", "HTML"]),
  maxRowsPerChunk: z.number().int().positive().default(20)
}).strict();

export const RagTableAwareSemanticChunkerOutputSchema = z.object({
  tableChunks: z.array(z.object({
    chunkId: z.string(),
    chunkContent: z.string(),
    rowsIncludedCount: z.number().int().positive(),
    headersPreserved: z.array(z.string())
  })),
  totalRowsProcessed: z.number().int().positive()
}).strict();

export type TRagTableAwareSemanticChunkerInput = z.infer<typeof RagTableAwareSemanticChunkerInputSchema>;
export type TRagTableAwareSemanticChunkerOutput = z.infer<typeof RagTableAwareSemanticChunkerOutputSchema>;
```

## 3. Procedimento de Execução & Algoritmo
1. Faz o parsing sintático da estrutura da tabela isolando os nomes das colunas (cabeçalhos).
2. Divide as linhas de dados em lotes menores que respeitem o limite de tokens configurado.
3. Prefixa cada lote com a linha de cabeçalho e separadores estruturais intactos.
4. Opcionalmente converte cada linha em representação textual semântica 'Chave: Valor' para indexação vetorial ideal.

## 4. Guardrails & Invariantes de Segurança
Tabelas nunca devem ser fatiadas sem a reprodução dos cabeçalhos em cada chunk individual resultante.
