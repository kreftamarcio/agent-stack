---
name: security-graphql-depth-complexity-limiter
description: "Análise estática de AST GraphQL antes da execução, calculando profundidade máxima e custo de complexidade para mitigar DoS."
domain: security
status: unverified
source_repo: kreftamarcio/q1-agent-stack@50ae231449512c7f011311ee9484f270627ac8ef:.agents/skills/q1-agent-stack/modules/security-graphql-depth-complexity-limiter/SKILL.md
license: MIT
---

# Security Graphql Depth Complexity Limiter

Percorre o documento de consulta GraphQL antes do processamento nos resolvers, somando o peso de cada campo e rejeitando consultas maliciosas aninhadas.

## 1. Gatilhos de Ativação & Recusa
- **Quando Usar:** Endpoints GraphQL expostos publicamente sujeitos a ataques de exaustão de recursos por queries circulares.
- **Quando Recusar:** APIs REST ou endpoints com esquemas estritamente planos de profundidade unitária.

## 2. Contrato de Entrada e Saída (TypeScript / Zod)
```typescript
import { z } from "zod";

export const SecurityGraphqlDepthComplexityLimiterInputSchema = z.object({
  queryDocumentAst: z.string(),
  maxAllowedDepth: z.number().int().min(1).max(15).default(7),
  maxComplexityScore: z.number().int().positive().default(1000)
}).strict();

export const SecurityGraphqlDepthComplexityLimiterOutputSchema = z.object({
  calculatedDepth: z.number().int().nonnegative(),
  calculatedComplexity: z.number().int().nonnegative(),
  isAllowed: z.boolean(),
  rejectionReason: z.string().optional()
}).strict();

export type TSecurityGraphqlDepthComplexityLimiterInput = z.infer<typeof SecurityGraphqlDepthComplexityLimiterInputSchema>;
export type TSecurityGraphqlDepthComplexityLimiterOutput = z.infer<typeof SecurityGraphqlDepthComplexityLimiterOutputSchema>;
```

## 3. Procedimento de Execução & Algoritmo
1. Faz o parse sintático do documento GraphQL sem executar os resolvers.
2. Percorre recursivamente os fragmentos e campos aninhados computando a profundidade da árvore.
3. Calcula o multiplicador de complexidade acumulado baseado em argumentos de paginação (first/limit).
4. Se a profundidade ou o score excederem os limites estritos, aborta com erro 400 antes de onerar o banco.

## 4. Guardrails & Invariantes de Segurança
Consultas contendo recursão cíclica infinita ou sem limite explícito de paginação devem ser rejeitadas.
