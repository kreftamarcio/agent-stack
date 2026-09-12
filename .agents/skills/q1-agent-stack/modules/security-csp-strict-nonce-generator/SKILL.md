---
name: security-csp-strict-nonce-generator
description: "Geração e injeção criptográfica de nonces CSP únicos por requisição com desativação de unsafe-inline e mitigação de DOM-XSS."
domain: security
status: unverified
source_repo: sheenabrantleybfl8f-png/ski@50ae231449512c7f011311ee9484f270627ac8ef:.agents/skills/q1-agent-stack/modules/security-csp-strict-nonce-generator/SKILL.md
license: MIT
---

# Security Csp Strict Nonce Generator

Gera um nonce criptograficamente forte para cada resposta HTTP e injeta no cabeçalho Content-Security-Policy e nos scripts autorizados.

## 1. Gatilhos de Ativação & Recusa
- **Quando Usar:** Renderização de páginas web modernas, SPAs e frameworks SSR protegendo contra XSS refletido e armazenado.
- **Quando Recusar:** APIs headless puras de backend que transmitem apenas JSON/Protobuf.

## 2. Contrato de Entrada e Saída (TypeScript / Zod)
```typescript
import { z } from "zod";

export const SecurityCspStrictNonceGeneratorInputSchema = z.object({
  requestPath: z.string(),
  nonceByteLength: z.number().int().min(16).default(32)
}).strict();

export const SecurityCspStrictNonceGeneratorOutputSchema = z.object({
  cspHeaderValue: z.string(),
  scriptNonce: z.string(),
  strictDynamicEnabled: z.boolean()
}).strict();

export type TSecurityCspStrictNonceGeneratorInput = z.infer<typeof SecurityCspStrictNonceGeneratorInputSchema>;
export type TSecurityCspStrictNonceGeneratorOutput = z.infer<typeof SecurityCspStrictNonceGeneratorOutputSchema>;
```

## 3. Procedimento de Execução & Algoritmo
1. Gera 32 bytes de entropia via gerador pseudoaleatório criptográfico (CSPRNG).
2. Codifica em Base64 seguro para URL gerando o valor do nonce.
3. Constrói o cabeçalho CSP com script-src 'nonce-{valor}' 'strict-dynamic' https: 'unsafe-inline'.
4. Anexa o nonce ao contexto da requisição para injeção nos templates HTML.

## 4. Guardrails & Invariantes de Segurança
O nonce deve ser único por requisição e nunca reutilizado entre diferentes respostas HTTP.
