---
name: context-code-comment-pruner
description: "Poda de comentários de código desnecessários mantendo tipagens e assinaturas de funções para economia de tokens."
domain: context
status: unverified
source_repo: kreftamarcio/q1-agent-stack@ce3c5c2a386bafedd05ab1500a5a18ed8aed3a18:.agents/skills/q1-agent-stack/modules/context-code-comment-pruner/SKILL.md
license: MIT
---

# Context Code Comment Pruner

Analisa o código-fonte removendo blocos de comentários redundantes e documentações obsoletas, preservando anotações de tipagem e asserções formais.

## 1. Gatilhos de Ativação & Recusa
- **Quando Usar:** Injeção de bibliotecas externas extensas em contexto onde o limite de tokens é o gargalo principal.
- **Quando Recusar:** Revisão e auditoria de documentação de código em que os comentários são o objeto direto da análise.

## 2. Contrato de Entrada e Saída (TypeScript / Zod)
```typescript
import { z } from "zod";

export const ContextCodeCommentPrunerInputSchema = z.object({
  rawCode: z.string(),
  preserveDocstrings: z.boolean().default(false),
  language: z.enum(["typescript", "python", "go", "c"])

}).strict();

export const ContextCodeCommentPrunerOutputSchema = z.object({
  prunedCode: z.string(),
  charactersRemovedCount: z.number().int().nonnegative(),
  estimatedTokensSaved: z.number().int().nonnegative()
}).strict();

export type TContextCodeCommentPrunerInput = z.infer<typeof ContextCodeCommentPrunerInputSchema>;
export type TContextCodeCommentPrunerOutput = z.infer<typeof ContextCodeCommentPrunerOutputSchema>;
```

## 3. Procedimento de Execução & Algoritmo
1. Utiliza analisador léxico da linguagem identificando tokens de comentários de linha única (//, #) e multilinhas (/* */).
2. Descarta comentários explicativos óbvios e linhas em branco consecutivas.
3. Preserva diretivas de compilação essenciais e anotações de tipo de interface.
4. Retorna o código limpo e compacto maximizando o espaço útil da janela de contexto.

## 4. Guardrails & Invariantes de Segurança
Proibido remover diretivas de compilador defensivas como '@ts-ignore' ou 'nolint' que alterem o comportamento do código.
