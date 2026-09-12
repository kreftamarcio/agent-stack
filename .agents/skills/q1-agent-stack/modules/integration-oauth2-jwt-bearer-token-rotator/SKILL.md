---
name: integration-oauth2-jwt-bearer-token-rotator
description: "Rotação proativa de credenciais de acesso OAuth2 JWT Bearer com renovação antecipada e bloqueio de concorrência."
domain: integration
status: unverified
source_repo: kreftamarcio/q1-agent-stack@d2a5c2ad5635787568f419a5eac0d6ddc1995f2b:.agents/skills/q1-agent-stack/modules/integration-oauth2-jwt-bearer-token-rotator/SKILL.md
license: MIT
---

# Integration Oauth2 Jwt Bearer Token Rotator

Controla a expiração de tokens de acesso JWT emitidos por servidores de autorização, agendando a renovação antes do término da validade para prevenir requisições rejeitadas com erro 401 durante rajadas de tráfego.

## 1. Gatilhos de Ativação & Recusa
- **Quando Usar:** Microsserviços que consomem APIs corporativas protegidas por OAuth2 ou OpenID Connect.
- **Quando Recusar:** Autenticação estática baseada em tokens de longa duração pré-provisionados sem expiração.

## 2. Contrato de Entrada e Saída (TypeScript / Zod)
```typescript
import { z } from "zod";

export const IntegrationOauth2JwtBearerTokenRotatorInputSchema = z.object({
  tokenEndpointUrl: z.string().url(),
  clientId: z.string(),
  clientSecret: z.string(),
  currentTokenExpiryTimestamp: z.number().int(),
  refreshSafetyMarginSeconds: z.number().int().positive().default(60)
}).strict();

export const IntegrationOauth2JwtBearerTokenRotatorOutputSchema = z.object({
  requiresRefresh: z.boolean(),
  validAccessToken: z.string(),
  newExpiresInSeconds: z.number().int().positive()
}).strict();

export type TIntegrationOauth2JwtBearerTokenRotatorInput = z.infer<typeof IntegrationOauth2JwtBearerTokenRotatorInputSchema>;
export type TIntegrationOauth2JwtBearerTokenRotatorOutput = z.infer<typeof IntegrationOauth2JwtBearerTokenRotatorOutputSchema>;
```

## 3. Procedimento de Execução & Algoritmo
1. Compara o carimbo de tempo atual com a data de expiração do token subtraindo a margem de segurança.
2. Se o token estiver prestes a expirar, adquire um lock de concorrência para evitar múltiplas chamadas ao servidor de autorização.
3. Dispara requisição com grant_type client_credentials ou refresh_token atualizando as credenciais em memória.
4. Libera o lock e disponibiliza o novo token de acesso para a fila de clientes da aplicação.

## 4. Guardrails & Invariantes de Segurança
Nunca expor credenciais secretas (client_secret) em mensagens de log ou traces de depuração durante renovação.
