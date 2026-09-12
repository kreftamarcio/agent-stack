---
name: security-memory-safe-buffer-sanitizer
description: "Sanitização e zeramento explícito de buffers de memória contendo credenciais e chaves após o uso."
domain: security
status: unverified
source_repo: sheenabrantleybfl8f-png/ski@50ae231449512c7f011311ee9484f270627ac8ef:.agents/skills/q1-agent-stack/modules/security-memory-safe-buffer-sanitizer/SKILL.md
license: MIT
---

# Security Memory Safe Buffer Sanitizer

Sobrescreve áreas de memória sensíveis com bytes nulos imediatamente após o término das operações criptográficas, prevenindo vazamentos via heap inspection.

## 1. Gatilhos de Ativação & Recusa
- **Quando Usar:** Módulos de criptografia, gerenciamento de chaves privadas, senhas mestras e manipulação de certificados.
- **Quando Recusar:** Processamento de dados de texto regulares sem requisitos de confidencialidade criptográfica.

## 2. Contrato de Entrada e Saída (TypeScript / Zod)
```typescript
import { z } from "zod";

export const SecurityMemorySafeBufferSanitizerInputSchema = z.object({
  bufferByteLength: z.number().int().positive(),
  memoryAddressOrId: z.string(),
  wipeAlgorithm: z.enum(["ZERO_FILL", "RANDOM_THEN_ZERO"]).default("ZERO_FILL")
}).strict();

export const SecurityMemorySafeBufferSanitizerOutputSchema = z.object({
  isZeroed: z.boolean(),
  wipeConfirmedBytes: z.number().int().positive(),
  garbageCollectionSafeguardApplied: z.boolean()
}).strict();

export type TSecurityMemorySafeBufferSanitizerInput = z.infer<typeof SecurityMemorySafeBufferSanitizerInputSchema>;
export type TSecurityMemorySafeBufferSanitizerOutput = z.infer<typeof SecurityMemorySafeBufferSanitizerOutputSchema>;
```

## 3. Procedimento de Execução & Algoritmo
1. Aloca buffer de memória de tamanho fixo em memória não gerenciada ou array tipado.
2. Executa a operação criptográfica com os dados sensíveis.
3. Sobrescreve cada byte do buffer sequencialmente com zeros ou padrões aleatórios sem otimização de descarte de escrita pelo compilador.
4. Libera a referência ao buffer garantindo que cópias não permaneçam no heap.

## 4. Guardrails & Invariantes de Segurança
Nunca confiar que o Garbage Collector convencional limpará segredos da memória de forma oportuna ou determinística.
