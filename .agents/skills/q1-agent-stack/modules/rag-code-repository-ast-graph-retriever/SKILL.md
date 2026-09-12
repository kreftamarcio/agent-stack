---
name: rag-code-repository-ast-graph-retriever
description: "Recuperação especializada em repositórios de código correlacionando símbolos, chamadas e declarações de tipo."
domain: rag
status: unverified
source_repo: sheenabrantleybfl8f-png/ski@c26ff92058c4914ea9596df541685357a924a98d:.agents/skills/q1-agent-stack/modules/rag-code-repository-ast-graph-retriever/SKILL.md
license: MIT
---

# Rag Code Repository Ast Graph Retriever

Combina busca vetorial sobre docstrings com travessia de grafos de símbolos da linguagem, recuperando a implementação exata e seus tipos dependentes.

## 1. Gatilhos de Ativação & Recusa
- **Quando Usar:** Assistentes de programação resolvendo issues complexas com dependências distribuídas em múltiplos arquivos.
- **Quando Recusar:** Busca em documentos de texto livre sem código-fonte associado.

## 2. Contrato de Entrada e Saída (TypeScript / Zod)
```typescript
import { z } from "zod";

export const RagCodeRepositoryAstGraphRetrieverInputSchema = z.object({
  codeQueryOrSignature: z.string(),
  repositoryRootPath: z.string(),
  maxResolvedCallDepth: z.number().int().min(1).max(3).default(1)
}).strict();

export const RagCodeRepositoryAstGraphRetrieverOutputSchema = z.object({
  matchedSymbolDefinitions: z.array(z.record(z.any())),
  callerCalleeGraphSnippet: z.record(z.any()),
  retrievalAccuracy: z.number().min(0).max(1)
}).strict();

export type TRagCodeRepositoryAstGraphRetrieverInput = z.infer<typeof RagCodeRepositoryAstGraphRetrieverInputSchema>;
export type TRagCodeRepositoryAstGraphRetrieverOutput = z.infer<typeof RagCodeRepositoryAstGraphRetrieverOutputSchema>;
```

## 3. Procedimento de Execução & Algoritmo
1. Localiza os nós de declaração de funções correspondentes à consulta no índice de símbolos.
2. Extrai o bloco de implementação e todas as interfaces importadas referenciadas na assinatura.
3. Recupera chamadores imediatos (callers) para exemplificar padrões reais de uso no repositório.
4. Formata o contexto de código estruturado com caminhos de arquivo canônicos e números de linha.

## 4. Guardrails & Invariantes de Segurança
Proibido incluir arquivos de build gerados (dist/, node_modules/, target/) no contexto de código recuperado.
