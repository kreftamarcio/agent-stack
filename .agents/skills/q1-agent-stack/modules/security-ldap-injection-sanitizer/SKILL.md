---
name: security-ldap-injection-sanitizer
description: "Sanitização e escaping de filtros de busca LDAP para prevenção de bypass de autenticação e vazamento de diretório."
domain: security
status: unverified
source_repo: kreftamarcio/q1-agent-stack@50ae231449512c7f011311ee9484f270627ac8ef:.agents/skills/q1-agent-stack/modules/security-ldap-injection-sanitizer/SKILL.md
license: MIT
---

# Security Ldap Injection Sanitizer

Aplica caracteres de escape adequados (RFC 4515) para caracteres reservados em filtros de busca LDAP (*, (, ), \, NUL), impedindo injeção de cláusulas lógicas.

## 1. Gatilhos de Ativação & Recusa
- **Quando Usar:** Sistemas de autenticação corporativa integrados com Active Directory ou OpenLDAP.
- **Quando Recusar:** Autenticações baseadas em banco de dados relacional SQL ou provedores modernos SAML/OIDC.

## 2. Contrato de Entrada e Saída (TypeScript / Zod)
```typescript
import { z } from "zod";

export const SecurityLdapInjectionSanitizerInputSchema = z.object({
  userInputFilter: z.string(),
  targetAttribute: z.string().default("sAMAccountName")
}).strict();

export const SecurityLdapInjectionSanitizerOutputSchema = z.object({
  sanitizedLdapFilter: z.string(),
  injectionAttemptDetected: z.boolean(),
  escapedCharactersCount: z.number().int().nonnegative()
}).strict();

export type TSecurityLdapInjectionSanitizerInput = z.infer<typeof SecurityLdapInjectionSanitizerInputSchema>;
export type TSecurityLdapInjectionSanitizerOutput = z.infer<typeof SecurityLdapInjectionSanitizerOutputSchema>;
```

## 3. Procedimento de Execução & Algoritmo
1. Examina a string de entrada fornecida pelo usuário procurando caracteres especiais de controle LDAP.
2. Substitui caracteres reservados pela sua representação hexadecimal com barra invertida (ex: '\*' por '\2a').
3. Monta o filtro LDAP completo encapsulando a expressão em delimitadores estruturados seguros.
4. Verifica que o filtro resultante mantém a árvore de busca restrita ao escopo do atributo pretendido.

## 4. Guardrails & Invariantes de Segurança
Nunca concatenar entradas de formulário diretamente em filtros de consulta LDAP sem sanitização estrita RFC 4515.
