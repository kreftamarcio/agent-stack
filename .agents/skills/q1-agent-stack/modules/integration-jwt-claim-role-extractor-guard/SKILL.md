---
name: integration-jwt-claim-role-extractor-guard
description: "Extração e validação estrita de escopos, papéis e permissões contidos em tokens de acesso JWT."
domain: integration
status: unverified
source_repo: kreftamarcio/q1-agent-stack@d2a5c2ad5635787568f419a5eac0d6ddc1995f2b:.agents/skills/q1-agent-stack/modules/integration-jwt-claim-role-extractor-guard/SKILL.md
license: MIT
---

# Integration Jwt Claim Role Extractor Guard

Decodifica as reivindicações (claims) de identidade de tokens JWT de clientes em gateways de API, validando escopos e papéis de usuário contra a matriz de controle de acesso (RBAC/ABAC) antes da delegação interna.

## 1. Gatilhos de Ativação & Recusa
- **Quando Usar:** Middlewares de autorização de API, serviços de borda e autenticação de chamadas de microsserviços.
- **Quando Recusar:** Validação de integridade criptográfica primária (que deve preceder a extração das claims).

## 2. Contrato de Entrada e Saída (TypeScript / Zod)
```typescript
import { z } from "zod";

export const IntegrationJwtClaimRoleExtractorGuardInputSchema = z.object({
  decodedJwtClaims: z.record(z.unknown()),
  requiredRoles: z.array(z.string()),
  requiredScopes: z.array(z.string())
}).strict();

export const IntegrationJwtClaimRoleExtractorGuardOutputSchema = z.object({
  isAuthorized: z.boolean(),
  extractedUserRoles: z.array(z.string()),
  extractedScopes: z.array(z.string()),
  missingPermissions: z.array(z.string())
}).strict();

export type TIntegrationJwtClaimRoleExtractorGuardInput = z.infer<typeof IntegrationJwtClaimRoleExtractorGuardInputSchema>;
export type TIntegrationJwtClaimRoleExtractorGuardOutput = z.infer<typeof IntegrationJwtClaimRoleExtractorGuardOutputSchema>;
```

## 3. Procedimento de Execução & Algoritmo
1. Extrai os campos de papéis (roles, groups) e permissões (scope, scp) da carga útil do token.
2. Normaliza os escopos em lista homogênea de strings eliminando duplicatas e espaços redundantes.
3. Compara os valores extraídos com os requisitos mínimos configurados para a rota solicitada.
4. Concede acesso ou rejeita a requisição emitindo código de erro HTTP 403 Forbidden.

## 4. Guardrails & Invariantes de Segurança
Não confiar exclusivamente no campo 'roles' caso o token tenha sido emitido por provedor de identidade externo não federado.
