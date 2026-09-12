---
name: context-codebase-symbol-graph-slicer
description: "Fatiamento de grafo de símbolos de código para inclusão apenas das dependências diretamente impactadas pelo patch."
domain: context
status: unverified
source_repo: sheenabrantleybfl8f-png/ski@ce3c5c2a386bafedd05ab1500a5a18ed8aed3a18:.agents/skills/q1-agent-stack/modules/context-codebase-symbol-graph-slicer/SKILL.md
license: MIT
---

# Context Codebase Symbol Graph Slicer

Percorre a árvore de tipos e chamadas da linguagem incluindo apenas as assinaturas dos tipos ancestrais e funções dependentes do arquivo editado.

## 1. Gatilhos de Ativação & Recusa
- **Quando Usar:** Tarefas de edição de código de alta precisão em monorepositórios com milhões de linhas de código.
- **Quando Recusar:** Scaffolding inicial de projetos vazios sem base de código prévia.

## 2. Contrato de Entrada e Saída (TypeScript / Zod)
```typescript
import { z } from "zod";

export const ContextCodebaseSymbolGraphSlicerInputSchema = z.object({
  modifiedSymbolName: z.string(),
  targetSourceFile: z.string(),
  maxTraversalHops: z.number().int().min(1).max(5).default(2)
}).strict();

export const ContextCodebaseSymbolGraphSlicerOutputSchema = z.object({
  slicedContextCode: z.string(),
  includedSymbolsCount: z.number().int().positive(),
  prunedUnrelatedSymbolsCount: z.number().int().nonnegative()
}).strict();

export type TContextCodebaseSymbolGraphSlicerInput = z.infer<typeof ContextCodebaseSymbolGraphSlicerInputSchema>;
export type TContextCodebaseSymbolGraphSlicerOutput = z.infer<typeof ContextCodebaseSymbolGraphSlicerOutputSchema>;
```

## 3. Procedimento de Execução & Algoritmo
1. Localiza o símbolo alvo modificado no índice de símbolos do repositório (Language Server Protocol / ctags).
2. Constrói o subgrafo de dependências diretas e indiretas até o limite de saltos (hops) configurado.
3. Extrai as interfaces e declarações de tipos dos nós presentes no subgrafo fatiado.
4. Concatena os fragmentos em contexto compacto de dependências sem ruído de arquivos alheios.

## 4. Guardrails & Invariantes de Segurança
Proibido incluir arquivos de testes ou mocks no contexto fatiado a menos que o símbolo modificado seja o próprio teste.
