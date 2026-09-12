---
name: quality-dynamic-api-contract-fuzzer
description: "Fuzzing dinâmico de endpoints de API gerando payloads com dados truncados, tipos invertidos e injeções."
domain: quality
status: unverified
source_repo: sheenabrantleybfl8f-png/ski@01bf1d9429af47e19301926412b9672b1ba8a751:.agents/skills/q1-agent-stack/modules/quality-dynamic-api-contract-fuzzer/SKILL.md
license: MIT
---

# Quality Dynamic Api Contract Fuzzer

Dispara requisições automatizadas contra endpoints HTTP alterando sistematicamente formatos esperados para verificar se a camada de validação responde sempre com erros 4xx estruturados sem crash 500.

## 1. Gatilhos de Ativação & Recusa
- **Quando Usar:** Auditoria de resiliência de rotas públicas de backend e controladores de microsserviços.
- **Quando Recusar:** Sistemas de teste conectados a bancos de dados produtivos ou com custos por chamada de API externa.

## 2. Contrato de Entrada e Saída (TypeScript / Zod)
```typescript
import { z } from "zod";

export const QualityDynamicApiContractFuzzerInputSchema = z.object({
  endpointRoute: z.string(),
  validSamplePayload: z.record(z.unknown()),
  fuzzIterations: z.number().int().positive().default(50)
}).strict();

export const QualityDynamicApiContractFuzzerOutputSchema = z.object({
  unhandledServerErrorsCount: z.number().int().nonnegative(),
  structuredValidationPassedRate: z.number().min(0).max(1),
  vulnerablePayloads: z.array(z.unknown())
}).strict();

export type TQualityDynamicApiContractFuzzerInput = z.infer<typeof QualityDynamicApiContractFuzzerInputSchema>;
export type TQualityDynamicApiContractFuzzerOutput = z.infer<typeof QualityDynamicApiContractFuzzerOutputSchema>;
```

## 3. Procedimento de Execução & Algoritmo
1. Mapeia cada campo do payload válido de referência e seu respectivo tipo de dados.
2. Injeta mutações: valores nulos, strings vazias, inteiros gigantescos, caracteres especiais e booleanos no lugar de objetos.
3. Dispara as requisições contra o servidor de homologação e analisa o status code HTTP retornado.
4. Registra qualquer resposta com código HTTP 500 (Internal Server Error) como falha de contenção.

## 4. Guardrails & Invariantes de Segurança
Todo erro de validação deve retornar código HTTP 400 ou 422 com payload JSON padronizado e seguro.
