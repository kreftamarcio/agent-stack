---
name: integration-grpc-status-code-error-translator
description: "Mapeamento semântico bidirecional rigoroso entre códigos de status gRPC e respostas HTTP REST padronizadas (RFC 7807)."
domain: integration
status: unverified
source_repo: kreftamarcio/q1-agent-stack@d2a5c2ad5635787568f419a5eac0d6ddc1995f2b:.agents/skills/q1-agent-stack/modules/integration-grpc-status-code-error-translator/SKILL.md
license: MIT
---

# Integration Grpc Status Code Error Translator

Converte códigos de falha gRPC (como NOT_FOUND, PERMISSION_DENIED, RESOURCE_EXHAUSTED) em códigos HTTP correspondentes (404, 403, 429) estruturados conforme a especificação Problem Details para clareza da API pública.

## 1. Gatilhos de Ativação & Recusa
- **Quando Usar:** Gateways de API e camadas de transcodificação de protocolo gRPC-to-JSON/REST.
- **Quando Recusar:** Serviços internos que operam exclusivamente sobre transporte nativo HTTP/2 gRPC de ponta a ponta.

## 2. Contrato de Entrada e Saída (TypeScript / Zod)
```typescript
import { z } from "zod";

export const IntegrationGrpcStatusCodeErrorTranslatorInputSchema = z.object({
  grpcStatusCode: z.number().int().min(0).max(16),
  grpcStatusMessage: z.string(),
  grpcErrorDetails: z.array(z.record(z.unknown())).optional()
}).strict();

export const IntegrationGrpcStatusCodeErrorTranslatorOutputSchema = z.object({
  httpStatusCode: z.number().int().min(100).max(599),
  problemDetailsJson: z.object({
    type: z.string(),
    title: z.string(),
    status: z.number(),
    detail: z.string()
  })
}).strict();

export type TIntegrationGrpcStatusCodeErrorTranslatorInput = z.infer<typeof IntegrationGrpcStatusCodeErrorTranslatorInputSchema>;
export type TIntegrationGrpcStatusCodeErrorTranslatorOutput = z.infer<typeof IntegrationGrpcStatusCodeErrorTranslatorOutputSchema>;
```

## 3. Procedimento de Execução & Algoritmo
1. Localiza a correspondência canônica do código gRPC na tabela canônica do padrão Google RPC Status.
2. Constrói a resposta de erro estruturada com tipo URI descritivo e mensagem amigável.
3. Mapeia detalhes de violações de campos (BadRequest.FieldViolation) para o corpo da resposta HTTP.
4. Retorna a resposta REST enriquecida preservando o código de rastreamento original.

## 4. Guardrails & Invariantes de Segurança
Nunca vazar stack traces internas do servidor gRPC em ambientes de produção através dos detalhes de erro.
