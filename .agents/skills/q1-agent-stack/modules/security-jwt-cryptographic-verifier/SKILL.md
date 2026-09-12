---
name: security-jwt-cryptographic-verifier
description: "Validação rigorosa de tokens JWT com verificação de algoritmo explícito, chave pública assimétrica e checagem de claims temporais."
domain: security
status: unverified
source_repo: kreftamarcio/q1-agent-stack@50ae231449512c7f011311ee9484f270627ac8ef:.agents/skills/q1-agent-stack/modules/security-jwt-cryptographic-verifier/SKILL.md
license: MIT
---

# Security Jwt Cryptographic Verifier

Impõe validação criptográfica estrita em tokens JWT, prevenindo ataques do tipo 'alg: none', ataques de confusão de chave HMAC/RSA e rejeitando tokens expirados.

## 1. Gatilhos de Ativação & Recusa
- **Quando Usar:** Autenticação em APIs REST, gRPC metadata e autorização de tokens de acesso bearer.
- **Quando Recusar:** Sessões opacas de banco de dados baseadas em cookies de chave única de baixa complexidade.

## 2. Contrato de Entrada e Saída (TypeScript / Zod)
```typescript
import { z } from "zod";

export const SecurityJwtCryptographicVerifierInputSchema = z.object({
  token: z.string(),
  allowedAlgorithms: z.array(z.enum(["RS256", "ES256", "EdDSA"])).min(1),
  expectedIssuer: z.string(),
  expectedAudience: z.string(),
  clockSkewSeconds: z.number().int().min(0).max(60).default(5)
}).strict();

export const SecurityJwtCryptographicVerifierOutputSchema = z.object({
  isValid: z.boolean(),
  subject: z.string().optional(),
  claims: z.record(z.any()).optional(),
  failureReason: z.string().optional()
}).strict();

export type TSecurityJwtCryptographicVerifierInput = z.infer<typeof SecurityJwtCryptographicVerifierInputSchema>;
export type TSecurityJwtCryptographicVerifierOutput = z.infer<typeof SecurityJwtCryptographicVerifierOutputSchema>;
```

## 3. Procedimento de Execução & Algoritmo
1. Decodifica o cabeçalho do token e valida se o algoritmo está presente na lista de algoritmos permitidos.
2. Rejeita imediatamente tokens com alg 'none', chaves simétricas inesperadas ou cabeçalhos nulos.
3. Verifica a assinatura criptográfica usando a chave pública do provedor de identidade.
4. Compara claims exp, nbf e iat com tolerância de clock skew limitada e valida issuer e audience.

## 4. Guardrails & Invariantes de Segurança
Proibido aceitar tokens cujo algoritmo do cabeçalho difira da configuração criptográfica esperada.
