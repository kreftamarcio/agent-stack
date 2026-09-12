---
name: security-subresource-integrity-hasher
description: "Cálculo e injeção automatizada de hashes SRI SHA-384 em tags script e link para proteção contra adulteração em CDN."
domain: security
status: unverified
source_repo: sheenabrantleybfl8f-png/ski@50ae231449512c7f011311ee9484f270627ac8ef:.agents/skills/q1-agent-stack/modules/security-subresource-integrity-hasher/SKILL.md
license: MIT
---

# Security Subresource Integrity Hasher

Gera hashes criptográficos para bibliotecas e recursos externos servidos via CDN, garantindo que o navegador recuse a execução se o arquivo for alterado.

## 1. Gatilhos de Ativação & Recusa
- **Quando Usar:** Pipelines de build frontend de aplicações web que carregam assets estáticos de origens de terceiros.
- **Quando Recusar:** Scripts dinâmicos gerados em tempo de execução com conteúdo mutável por sessão.

## 2. Contrato de Entrada e Saída (TypeScript / Zod)
```typescript
import { z } from "zod";

export const SecuritySubresourceIntegrityHasherInputSchema = z.object({
  assetContentBytes: z.string(),
  hashAlgorithm: z.enum(["sha256", "sha384", "sha512"]).default("sha384")
}).strict();

export const SecuritySubresourceIntegrityHasherOutputSchema = z.object({
  sriHashString: z.string(),
  htmlTagAttribute: z.string(),
  tamperProofValid: z.boolean()
}).strict();

export type TSecuritySubresourceIntegrityHasherInput = z.infer<typeof SecuritySubresourceIntegrityHasherInputSchema>;
export type TSecuritySubresourceIntegrityHasherOutput = z.infer<typeof SecuritySubresourceIntegrityHasherOutputSchema>;
```

## 3. Procedimento de Execução & Algoritmo
1. Lê os bytes exatos do artefato distribuído estático.
2. Computa o digest criptográfico usando a função de hash configurada (SHA-384 por padrão).
3. Codifica o digest em Base64 prefixando o algoritmo utilizado (ex: 'sha384-...').
4. Emite o atributo integrity='sha384-...' e crossorigin='anonymous' para inclusão na tag HTML.

## 4. Guardrails & Invariantes de Segurança
Recursos carregados de CDNs externas sem atributo de integridade SRI devem ser bloqueados pela política de deploy.
