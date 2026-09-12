---
name: security-session-fixation-cookie-hardener
description: "Mitigação de fixação de sessão com regeneração obrigatória de ID de sessão após login e aplicação de atributos defensivos de cookie."
domain: security
status: unverified
source_repo: kreftamarcio/q1-agent-stack@50ae231449512c7f011311ee9484f270627ac8ef:.agents/skills/q1-agent-stack/modules/security-session-fixation-cookie-hardener/SKILL.md
license: MIT
---

# Security Session Fixation Cookie Hardener

Garante que o identificador de sessão seja descartado e um novo seja emitido imediatamente após a autenticação bem-sucedida, configurando atributos defensivos de cookies.

## 1. Gatilhos de Ativação & Recusa
- **Quando Usar:** Endpoints de autenticação de usuários, login social e elevação de privilégios em aplicações web.
- **Quando Recusar:** Sistemas de autenticação stateless baseados exclusivamente em tokens de cabeçalho Authorization.

## 2. Contrato de Entrada e Saída (TypeScript / Zod)
```typescript
import { z } from "zod";

export const SecuritySessionFixationCookieHardenerInputSchema = z.object({
  preAuthSessionId: z.string(),
  isAuthenticated: z.literal(true),
  cookieDomain: z.string(),
  isHttpsConnection: z.literal(true)
}).strict();

export const SecuritySessionFixationCookieHardenerOutputSchema = z.object({
  postAuthSessionId: z.string(),
  isRegenerated: z.boolean(),
  setCookieHeader: z.string(),
  attributesEnforced: z.array(z.string())
}).strict();

export type TSecuritySessionFixationCookieHardenerInput = z.infer<typeof SecuritySessionFixationCookieHardenerInputSchema>;
export type TSecuritySessionFixationCookieHardenerOutput = z.infer<typeof SecuritySessionFixationCookieHardenerOutputSchema>;
```

## 3. Procedimento de Execução & Algoritmo
1. Recebe a requisição autenticada e invalida imediatamente a sessão temporária de pré-login.
2. Gera um novo identificador de sessão de 256 bits criptograficamente aleatório.
3. Migra dados autorizados de contexto para a nova sessão sem preservar o ID antigo.
4. Emite o cabeçalho Set-Cookie configurando HttpOnly, Secure, SameSite=Strict e caminho exato.

## 4. Guardrails & Invariantes de Segurança
Nunca manter o mesmo identificador de sessão após a transição de estado de usuário anônimo para autenticado.
