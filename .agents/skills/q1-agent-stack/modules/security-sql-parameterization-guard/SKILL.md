---
name: security-sql-parameterization-guard
description: "Detector em AST que intercepta concatenação dinâmica de strings em chamadas de banco e impõe consultas preparadas."
domain: security
status: unverified
source_repo: sheenabrantleybfl8f-png/ski@50ae231449512c7f011311ee9484f270627ac8ef:.agents/skills/q1-agent-stack/modules/security-sql-parameterization-guard/SKILL.md
license: MIT
---

# Security Sql Parameterization Guard

Inspeciona o código-fonte de repositórios identificando interpolações literais de strings em queries de banco de dados e forçando o uso de placeholders parametrizados.

## 1. Gatilhos de Ativação & Recusa
- **Quando Usar:** Revisões estáticas de segurança em camadas de acesso a dados (DAOs, repositórios, queries raw de ORM).
- **Quando Recusar:** Validação de queries geradas por query builders seguros com compilação parametrizada comprovada.

## 2. Contrato de Entrada e Saída (TypeScript / Zod)
```typescript
import { z } from "zod";

export const SecuritySqlParameterizationGuardInputSchema = z.object({
  rawSqlSnippet: z.string(),
  detectedInterpolations: z.array(z.string()),
  databaseDialect: z.enum(["POSTGRESQL", "MYSQL", "SQLITE", "ORACLE"])
}).strict();

export const SecuritySqlParameterizationGuardOutputSchema = z.object({
  isVulnerableToInjection: z.boolean(),
  parameterizedSql: z.string(),
  extractedParameters: z.record(z.any()),
  safetyCertified: z.boolean()
}).strict();

export type TSecuritySqlParameterizationGuardInput = z.infer<typeof SecuritySqlParameterizationGuardInputSchema>;
export type TSecuritySqlParameterizationGuardOutput = z.infer<typeof SecuritySqlParameterizationGuardOutputSchema>;
```

## 3. Procedimento de Execução & Algoritmo
1. Analisa a expressão SQL procurando operadores de concatenação (+) ou template literals interpolados (${...}).
2. Identifica se valores dinâmicos de variáveis estão sendo embutidos diretamente na sintaxe da consulta.
3. Substitui os valores interpolados por marcadores de parâmetro posicionais ou nomeados ($1, :param).
4. Retorna a query parametrizada acompanhada do vetor isolado de argumentos seguros.

## 4. Guardrails & Invariantes de Segurança
Proibido aprovar qualquer consulta SQL que concatene entradas do usuário diretamente no texto da query.
