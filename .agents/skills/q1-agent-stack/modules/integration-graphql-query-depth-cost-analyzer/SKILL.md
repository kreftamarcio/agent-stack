---
name: integration-graphql-query-depth-cost-analyzer
description: "Análise estática de árvore de consultas GraphQL com cálculo de profundidade e custo computacional antes da execução."
domain: integration
status: unverified
source_repo: kreftamarcio/q1-agent-stack@d2a5c2ad5635787568f419a5eac0d6ddc1995f2b:.agents/skills/q1-agent-stack/modules/integration-graphql-query-depth-cost-analyzer/SKILL.md
license: MIT
---

# Integration Graphql Query Depth Cost Analyzer

Examina o documento de consulta GraphQL recebido calculando a profundidade máxima de aninhamento e o custo acumulado de resolução para blindar os bancos de dados subjacentes contra ataques de negação de serviço.

## 1. Gatilhos de Ativação & Recusa
- **Quando Usar:** Servidores GraphQL públicos expostos a clientes web ou aplicativos de terceiros.
- **Quando Recusar:** Serviços internos com consultas fixas pré-compiladas (persisted queries) já autorizadas.

## 2. Contrato de Entrada e Saída (TypeScript / Zod)
```typescript
import { z } from "zod";

export const IntegrationGraphqlQueryDepthCostAnalyzerInputSchema = z.object({
  queryDocument: z.string(),
  maxAllowedDepth: z.number().int().positive().default(5),
  maxAllowedComplexityCost: z.number().int().positive().default(100)
}).strict();

export const IntegrationGraphqlQueryDepthCostAnalyzerOutputSchema = z.object({
  calculatedDepth: z.number().int().positive(),
  totalComplexityCost: z.number().int().positive(),
  isQueryAllowed: z.boolean(),
  rejectionReason: z.string().optional()
}).strict();

export type TIntegrationGraphqlQueryDepthCostAnalyzerInput = z.infer<typeof IntegrationGraphqlQueryDepthCostAnalyzerInputSchema>;
export type TIntegrationGraphqlQueryDepthCostAnalyzerOutput = z.infer<typeof IntegrationGraphqlQueryDepthCostAnalyzerOutputSchema>;
```

## 3. Procedimento de Execução & Algoritmo
1. Converte a query GraphQL em árvore de sintaxe abstrata (AST) identificando seleções e fragmentos.
2. Percorre a árvore em profundidade contabilizando o número de níveis de aninhamento hierárquico.
3. Aplica regras ponderadas de custo multiplicando listas e conexões por seus limites de paginação.
4. Rejeita a consulta com código de erro específico caso ultrapasse a profundidade ou o custo estipulado.

## 4. Guardrails & Invariantes de Segurança
Exigir parâmetros explícitos de paginação (first/limit) em todos os nós de relacionamento com coleções.
