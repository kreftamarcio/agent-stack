---
name: security-path-traversal-canonicalizer
description: "Resolução canônica de caminhos de arquivos com validação contra diretório base para prevenção de travessia de diretório."
domain: security
status: unverified
source_repo: kreftamarcio/q1-agent-stack@50ae231449512c7f011311ee9484f270627ac8ef:.agents/skills/q1-agent-stack/modules/security-path-traversal-canonicalizer/SKILL.md
license: MIT
---

# Security Path Traversal Canonicalizer

Normaliza caminhos de arquivo resolvendo links simbólicos e sequências '../', garantindo que o caminho final resida estritamente dentro da raiz autorizada.

## 1. Gatilhos de Ativação & Recusa
- **Quando Usar:** Operações de upload, download, leitura de relatórios e manipulação de arquivos com nomes fornecidos pelo cliente.
- **Quando Recusar:** Acesso a arquivos de sistema operados por processos com privilégios de kernel e caminhos fixos imutáveis.

## 2. Contrato de Entrada e Saída (TypeScript / Zod)
```typescript
import { z } from "zod";

export const SecurityPathTraversalCanonicalizerInputSchema = z.object({
  baseDirectory: z.string(),
  requestedPath: z.string(),
  allowSymlinks: z.boolean().default(false)
}).strict();

export const SecurityPathTraversalCanonicalizerOutputSchema = z.object({
  canonicalPath: z.string(),
  isContainedInBase: z.boolean(),
  isTraversalAttempt: z.boolean(),
  sanitizedTarget: z.string().optional()
}).strict();

export type TSecurityPathTraversalCanonicalizerInput = z.infer<typeof SecurityPathTraversalCanonicalizerInputSchema>;
export type TSecurityPathTraversalCanonicalizerOutput = z.infer<typeof SecurityPathTraversalCanonicalizerOutputSchema>;
```

## 3. Procedimento de Execução & Algoritmo
1. Remove caracteres nulos (%00) e sequências de escape do caminho solicitado.
2. Resolve o caminho canônico absoluto através de resolução de diretório real (realpath).
3. Verifica se o caminho canônico resultante começa com o prefixo exato do baseDirectory seguro.
4. Rejeita imediatamente qualquer tentativa de fuga do diretório com exceção de segurança.

## 4. Guardrails & Invariantes de Segurança
Se o caminho canônico resolvido não iniciar com o diretório base autorizado, a operação de I/O é abortada imediatamente.
