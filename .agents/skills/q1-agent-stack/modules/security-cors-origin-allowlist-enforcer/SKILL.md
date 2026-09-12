---
name: security-cors-origin-allowlist-enforcer
description: "Validação estrita de cabeçalhos CORS contra lista explícita de origens permitidas, rejeitando reflexão cega e subdomínios não autenticados."
domain: security
status: unverified
source_repo: kreftamarcio/q1-agent-stack@50ae231449512c7f011311ee9484f270627ac8ef:.agents/skills/q1-agent-stack/modules/security-cors-origin-allowlist-enforcer/SKILL.md
license: MIT
---

# Security Cors Origin Allowlist Enforcer

Inspeciona o cabeçalho Origin da requisição HTTP contra uma lista estrita de domínios permitidos, prevenindo ataques Cross-Origin e vazamento de dados de sessão.

## 1. Gatilhos de Ativação & Recusa
- **Quando Usar:** Servidores de API que respondem a aplicações frontend em domínios ou subdomínios específicos.
- **Quando Recusar:** APIs puramente públicas abertas a qualquer origem com dados não sensíveis.

## 2. Contrato de Entrada e Saída (TypeScript / Zod)
```typescript
import { z } from "zod";

export const SecurityCorsOriginAllowlistEnforcerInputSchema = z.object({
  requestOrigin: z.string().url(),
  allowedOrigins: z.array(z.string()).min(1),
  allowCredentials: z.boolean().default(true)
}).strict();

export const SecurityCorsOriginAllowlistEnforcerOutputSchema = z.object({
  isOriginAllowed: z.boolean(),
  accessControlAllowOrigin: z.string().optional(),
  accessControlAllowCredentials: z.boolean(),
  blockedReason: z.string().optional()
}).strict();

export type TSecurityCorsOriginAllowlistEnforcerInput = z.infer<typeof SecurityCorsOriginAllowlistEnforcerInputSchema>;
export type TSecurityCorsOriginAllowlistEnforcerOutput = z.infer<typeof SecurityCorsOriginAllowlistEnforcerOutputSchema>;
```

## 3. Procedimento de Execução & Algoritmo
1. Faz o parsing do cabeçalho Origin extraindo protocolo, host e porta exatos.
2. Compara a origem contra a allowlist de forma exata, rejeitando wildcards permissivos (*).
3. Rejeita origens nulas ('null') ou que utilizem prefixos enganosos em subdomínios.
4. Retorna os cabeçalhos Access-Control configurados estritamente para a origem validada.

## 4. Guardrails & Invariantes de Segurança
Proibido ecoar cegamente o cabeçalho Origin quando Access-Control-Allow-Credentials for true.
