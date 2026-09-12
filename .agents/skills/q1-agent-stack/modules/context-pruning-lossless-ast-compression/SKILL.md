---
name: context-pruning-lossless-ast-compression
description: "Poda de contexto e compressão sem perda de árvores sintáticas para payloads de código em prompts de LLMs."
domain: context
status: unverified
source_repo: sheenabrantleybfl8f-png/ski@ce3c5c2a386bafedd05ab1500a5a18ed8aed3a18:.agents/skills/q1-agent-stack/modules/context-pruning-lossless-ast-compression/SKILL.md
license: MIT
---

# Context Pruning Lossless Ast Compression

Reduz o volume de código enviado ao modelo removendo corpos de funções irrelevantes e comentários vazios, preservando assinaturas e tipos de interfaces intactos.

## 1. Gatilhos de Ativação & Recusa
- **Quando Usar:** Injeção de dependências de repositórios inteiros em prompts para permitir que o modelo compreenda contratos de API sem sobrecarga de tokens.
- **Quando Recusar:** Depuração linha a linha do corpo interno da própria função alvo sob modificação.

## 2. Contrato de Entrada e Saída (TypeScript / Zod)
```typescript
import { z } from "zod";

export const ContextPruningLosslessAstCompressionInputSchema = z.object({
  sourceCode: z.string(),
  language: z.enum(["typescript", "python", "go", "rust"]),
  preserveFunctionBodies: z.array(z.string()).default([])
}).strict();

export const ContextPruningLosslessAstCompressionOutputSchema = z.object({
  compressedCode: z.string(),
  originalTokenEstimate: z.number().int().positive(),
  compressedTokenEstimate: z.number().int().positive(),
  tokensSavedPercent: z.number().min(0).max(100)
}).strict();

export type TContextPruningLosslessAstCompressionInput = z.infer<typeof ContextPruningLosslessAstCompressionInputSchema>;
export type TContextPruningLosslessAstCompressionOutput = z.infer<typeof ContextPruningLosslessAstCompressionOutputSchema>;
```

## 3. Procedimento de Execução & Algoritmo
1. Realiza o parsing do código-fonte gerando a árvore sintática abstrata (AST).
2. Identifica funções e métodos cujo corpo não está na lista de preservação explícita.
3. Substitui o corpo interno por placeholder '/* ... truncated ... */' mantendo a assinatura e tipo de retorno intactos.
4. Regenera o código formatado e calcula o percentual de tokens economizados.

## 4. Guardrails & Invariantes de Segurança
Assinaturas de tipos, contratos Zod, enums e interfaces exportadas nunca devem sofrer truncamento.
