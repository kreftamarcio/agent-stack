---
name: anti-hallucination-code-ast-execution-sandbox-verifier
description: "Verificação estática e em sandbox de blocos de código gerados contra AST real, impedindo imports inexistentes e funções fantasma."
domain: anti-hallucination
status: unverified
source_repo: sheenabrantleybfl8f-png/ski@f4f8be29b129502aecb8624940530915f04c380f:.agents/skills/q1-agent-stack/modules/anti-hallucination-code-ast-execution-sandbox-verifier/SKILL.md
license: MIT
---

# Anti Hallucination Code Ast Execution Sandbox Verifier

Faz parse do código gerado em Abstract Syntax Tree (AST), checa imports e assinaturas de métodos antes de qualquer execução.

## 1. Gatilhos de Ativação & Recusa
- **Quando Usar:** Agentes geradores de código, ferramentas de refatoração automática e assistentes de programação.
- **Quando Recusar:** Documentação textual genérica sobre conceitos de algoritmos sem código executável.

## 2. Contrato de Entrada e Saída (TypeScript / Zod)
```typescript
import { z } from "zod";

export const AntiHallucinationCodeAstExecutionSandboxVerifierInputSchema = z.object({
  codeSnippet: z.string(),
  language: z.enum(["typescript", "javascript", "python", "bash"]),
  allowedImports: z.array(z.string())
}).strict();

export const AntiHallucinationCodeAstExecutionSandboxVerifierOutputSchema = z.object({
  syntaxValid: z.boolean(),
  invalidImports: z.array(z.string()),
  undefinedSymbols: z.array(z.string()),
  safeToExecute: z.boolean()
}).strict();

export type TAntiHallucinationCodeAstExecutionSandboxVerifierInput = z.infer<typeof AntiHallucinationCodeAstExecutionSandboxVerifierInputSchema>;
export type TAntiHallucinationCodeAstExecutionSandboxVerifierOutput = z.infer<typeof AntiHallucinationCodeAstExecutionSandboxVerifierOutputSchema>;
```

## 3. Procedimento de Execução & Algoritmo
1. Executa parser AST específico da linguagem indicada.
2. Inspeciona declarações de import contra a lista de pacotes permitidos.
3. Valida resolução de escopo de identificadores e variáveis.
4. Sinaliza bibliotecas ou métodos fictícios criados por alucinação do modelo.

## 4. Guardrails & Invariantes de Segurança
Código contendo referências a pacotes ou métodos inexistentes é imediatamente bloqueado.
