---
name: security-api-gateway-schema-conformance
description: "Validação estrita de contratos OpenAPI v3 em tempo de execução no gateway com descarte de propriedades desconhecidas."
domain: security
status: unverified
source_repo: kreftamarcio/q1-agent-stack@50ae231449512c7f011311ee9484f270627ac8ef:.agents/skills/q1-agent-stack/modules/security-api-gateway-schema-conformance/SKILL.md
license: MIT
---

# Security Api Gateway Schema Conformance

Intercepta requisições HTTP na fronteira do gateway validando tipos de parâmetros, formatos de payloads e rejeitando campos adicionais não especificados.

## 1. Gatilhos de Ativação & Recusa
- **Quando Usar:** Fronteiras de API expostas à internet protegendo microsserviços internos contra payloads malformados ou poluídos.
- **Quando Recusar:** Endpoints genéricos de ingestão de arquivos binários não estruturados.

## 2. Contrato de Entrada e Saída (TypeScript / Zod)
```typescript
import { z } from "zod";

export const SecurityApiGatewaySchemaConformanceInputSchema = z.object({
  httpMethod: z.enum(["GET", "POST", "PUT", "PATCH", "DELETE"]),
  pathPattern: z.string(),
  requestBodyJson: z.record(z.any()).optional(),
  openApiSchemaRef: z.string()
}).strict();

export const SecurityApiGatewaySchemaConformanceOutputSchema = z.object({
  isSchemaConformant: z.boolean(),
  validationErrors: z.array(z.string()),
  sanitizedBody: z.record(z.any()).optional(),
  rejectedExtraProperties: z.array(z.string())
}).strict();

export type TSecurityApiGatewaySchemaConformanceInput = z.infer<typeof SecurityApiGatewaySchemaConformanceInputSchema>;
export type TSecurityApiGatewaySchemaConformanceOutput = z.infer<typeof SecurityApiGatewaySchemaConformanceOutputSchema>;
```

## 3. Procedimento de Execução & Algoritmo
1. Localiza a operação correspondente no documento OpenAPI compilado com base no método e rota.
2. Valida cabeçalhos, parâmetros de query e path contra as definições de tipo do schema.
3. Aplica validação estrita no JSON de corpo da requisição proibindo additionalProperties quando não declaradas.
4. Se houver divergência estrutural, responde com erro 422 Unprocessable Entity detalhando os campos inválidos.

## 4. Guardrails & Invariantes de Segurança
Não encaminhar requisições downstream para serviços internos se a validação de contrato no gateway falhar.
