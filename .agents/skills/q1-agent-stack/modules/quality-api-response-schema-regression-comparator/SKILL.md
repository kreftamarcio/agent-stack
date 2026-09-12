---
name: quality-api-response-schema-regression-comparator
description: "Comparação automatizada de esquemas JSON de respostas de API identificando quebras sutis de compatibilidade."
domain: quality
status: unverified
source_repo: sheenabrantleybfl8f-png/ski@01bf1d9429af47e19301926412b9672b1ba8a751:.agents/skills/q1-agent-stack/modules/quality-api-response-schema-regression-comparator/SKILL.md
license: MIT
---

# Quality Api Response Schema Regression Comparator

Extrai e compara o grafo de tipos de payloads de resposta de APIs em produção e em desenvolvimento para assegurar que nenhum consumidor será quebrado por remoção ou alteração de tipo.

## 1. Gatilhos de Ativação & Recusa
- **Quando Usar:** Publicação de novas versões de rotas de API, migrações de backend e atualizações de frameworks.
- **Quando Recusar:** Endpoints privados de depuração interna sem consumidores externos declarados.

## 2. Contrato de Entrada e Saída (TypeScript / Zod)
```typescript
import { z } from "zod";

export const QualityApiResponseSchemaRegressionComparatorInputSchema = z.object({
  baselinePayloadSample: z.unknown(),
  candidatePayloadSample: z.unknown()
}).strict();

export const QualityApiResponseSchemaRegressionComparatorOutputSchema = z.object({
  isBackwardCompatible: z.boolean(),
  incompatibleFields: z.array(z.object({
    jsonPath: z.string(),
    baselineType: z.string(),
    candidateType: z.string()
  })),
  newOptionalFields: z.array(z.string())
}).strict();

export type TQualityApiResponseSchemaRegressionComparatorInput = z.infer<typeof QualityApiResponseSchemaRegressionComparatorInputSchema>;
export type TQualityApiResponseSchemaRegressionComparatorOutput = z.infer<typeof QualityApiResponseSchemaRegressionComparatorOutputSchema>;
```

## 3. Procedimento de Execução & Algoritmo
1. Deriva os tipos estruturais recursivos de ambos os payloads JSON fornecidos.
2. Percorre a árvore de propriedades verificando a permanência de todos os campos da linha de base.
3. Confirma se os tipos de dados existentes permanecem idênticos ou compatíveis com ampliação segura.
4. Verifica se campos novos adicionados possuem valor padrão ou são explicitamente opcionais.

## 4. Guardrails & Invariantes de Segurança
Proibir transformar campos obrigatórios em opcionais ou alterar nomes de propriedades sem versionamento formal.
