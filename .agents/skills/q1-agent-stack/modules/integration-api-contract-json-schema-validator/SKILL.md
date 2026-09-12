---
name: integration-api-contract-json-schema-validator
description: "Validação estrita de contratos de requisição e resposta contra especificações JSON Schema Draft-07 e Draft 2020-12."
domain: integration
status: unverified
source_repo: kreftamarcio/q1-agent-stack@d2a5c2ad5635787568f419a5eac0d6ddc1995f2b:.agents/skills/q1-agent-stack/modules/integration-api-contract-json-schema-validator/SKILL.md
license: MIT
---

# Integration Api Contract Json Schema Validator

Verifica se os dados trafegados na fronteira da API aderem estritamente aos tipos, padrões regex e propriedades obrigatórias declaradas, rejeitando requisições malformadas antes que alcancem o domínio de aplicação.

## 1. Gatilhos de Ativação & Recusa
- **Quando Usar:** Gateways de entrada, adaptadores de integração de terceiros e barramentos de mensagens corporativos.
- **Quando Recusar:** Cargas de dados binárias puras ou formatos não JSON (Protobuf, Avro, MessagePack).

## 2. Contrato de Entrada e Saída (TypeScript / Zod)
```typescript
import { z } from "zod";

export const IntegrationApiContractJsonSchemaValidatorInputSchema = z.object({
  payloadData: z.unknown(),
  contractSchema: z.record(z.unknown()),
  allowAdditionalProperties: z.boolean().default(false)
}).strict();

export const IntegrationApiContractJsonSchemaValidatorOutputSchema = z.object({
  isValidContract: z.boolean(),
  validationErrors: z.array(z.object({ dataPath: z.string(), message: z.string() })),
  sanitizedPayload: z.unknown().optional()
}).strict();

export type TIntegrationApiContractJsonSchemaValidatorInput = z.infer<typeof IntegrationApiContractJsonSchemaValidatorInputSchema>;
export type TIntegrationApiContractJsonSchemaValidatorOutput = z.infer<typeof IntegrationApiContractJsonSchemaValidatorOutputSchema>;
```

## 3. Procedimento de Execução & Algoritmo
1. Compila a definição JSON Schema assegurando integridade e ausência de referências circulares descontroladas.
2. Executa a validação estrutural completa do payload informando todas as violações encontradas.
3. Verifica propriedades adicionais não mapeadas caso a diretiva de schema fechado esteja ativada.
4. Retorna confirmação de conformidade ou lista de erros detalhada para retorno HTTP 400.

## 4. Guardrails & Invariantes de Segurança
Desativar 'additionalProperties' por padrão para impedir que clientes injetem campos espúrios nos modelos de dados.
