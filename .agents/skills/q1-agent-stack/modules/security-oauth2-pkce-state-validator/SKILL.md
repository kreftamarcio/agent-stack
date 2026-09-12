---
name: security-oauth2-pkce-state-validator
description: "Implementação e validação de fluxo OAuth 2.0 Authorization Code com PKCE (S256 code challenge) e verificação de token state."
domain: security
status: unverified
source_repo: sheenabrantleybfl8f-png/ski@50ae231449512c7f011311ee9484f270627ac8ef:.agents/skills/q1-agent-stack/modules/security-oauth2-pkce-state-validator/SKILL.md
license: MIT
---

# Security Oauth2 Pkce State Validator

Protege a troca de tokens em fluxos OAuth 2.0 através da geração e validação de code_verifier, code_challenge SHA-256 e state criptográfico anti-CSRF.

## 1. Gatilhos de Ativação & Recusa
- **Quando Usar:** Autenticação em Single Page Apps (SPAs), aplicativos móveis e integrações com provedores OpenID Connect.
- **Quando Recusar:** Comunicação direta entre servidores confiáveis usando credenciais de cliente OAuth2 (client_credentials).

## 2. Contrato de Entrada e Saída (TypeScript / Zod)
```typescript
import { z } from "zod";

export const SecurityOauth2PkceStateValidatorInputSchema = z.object({
  codeVerifier: z.string().min(43).max(128),
  codeChallenge: z.string(),
  codeChallengeMethod: z.literal("S256"),
  sentState: z.string().min(32),
  receivedState: z.string().min(32)
}).strict();

export const SecurityOauth2PkceStateValidatorOutputSchema = z.object({
  isPkceValid: z.boolean(),
  isStateValid: z.boolean(),
  flowApproved: z.boolean()
}).strict();

export type TSecurityOauth2PkceStateValidatorInput = z.infer<typeof SecurityOauth2PkceStateValidatorInputSchema>;
export type TSecurityOauth2PkceStateValidatorOutput = z.infer<typeof SecurityOauth2PkceStateValidatorOutputSchema>;
```

## 3. Procedimento de Execução & Algoritmo
1. Valida a correspondência exata em tempo constante entre sentState e receivedState.
2. Computa o hash SHA-256 do codeVerifier fornecido pelo cliente.
3. Codifica o digest resultante em Base64 URL-safe sem padding.
4. Compara o valor calculado com o codeChallenge registrado na autorização inicial.

## 4. Guardrails & Invariantes de Segurança
Rejeitar qualquer requisição com code_challenge_method igual a 'plain' ou tokens de state divergentes.
