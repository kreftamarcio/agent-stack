---
name: integration-openapi-client-sdk-spec-validator
description: "Validação sintática e semântica de especificações OpenAPI 3.0/3.1 antes da geração automatizada de SDKs."
domain: integration
status: unverified
source_repo: sheenabrantleybfl8f-png/ski@d2a5c2ad5635787568f419a5eac0d6ddc1995f2b:.agents/skills/q1-agent-stack/modules/integration-openapi-client-sdk-spec-validator/SKILL.md
license: MIT
---

# Integration Openapi Client Sdk Spec Validator

Verifica se arquivos de especificação OpenAPI contêm todos os componentes essenciais (paths, operationId, responses, schemas) com conformidade semântica para evitar a geração de código cliente defeituoso.

## 1. Gatilhos de Ativação & Recusa
- **Quando Usar:** Automação de geração de bibliotecas clientes (SDKs) e esteiras de documentação interativa de API.
- **Quando Recusar:** Desenvolvimento exploratório rápido de protótipos de interface sem documentação contratual.

## 2. Contrato de Entrada e Saída (TypeScript / Zod)
```typescript
import { z } from "zod";

export const IntegrationOpenapiClientSdkSpecValidatorInputSchema = z.object({
  openApiSpecContent: z.record(z.unknown()),
  targetOpenApiVersion: z.enum(['3.0.0', '3.1.0']).default('3.1.0'),
  strictOperationIdCheck: z.boolean().default(true)
}).strict();

export const IntegrationOpenapiClientSdkSpecValidatorOutputSchema = z.object({
  isValidSpecification: z.boolean(),
  syntaxErrorsFound: z.array(z.string()),
  operationsCount: z.number().int().nonnegative()
}).strict();

export type TIntegrationOpenapiClientSdkSpecValidatorInput = z.infer<typeof IntegrationOpenapiClientSdkSpecValidatorInputSchema>;
export type TIntegrationOpenapiClientSdkSpecValidatorOutput = z.infer<typeof IntegrationOpenapiClientSdkSpecValidatorOutputSchema>;
```

## 3. Procedimento de Execução & Algoritmo
1. Valida a estrutura raiz da especificação confirmando a presença de info, paths e componentes de segurança.
2. Varre todas as rotas e verbos assegurando que cada método possua um operationId único e descritivo.
3. Confirma se todas as respostas HTTP declaram esquemas válidos para os códigos de sucesso (200/201).
4. Emite atestado de conformidade autorizando a compilação de clientes de código gerados.

## 4. Guardrails & Invariantes de Segurança
Rejeitar especificações com operationIds duplicados para prevenir colisão de nomes em SDKs TypeScript/Python.
