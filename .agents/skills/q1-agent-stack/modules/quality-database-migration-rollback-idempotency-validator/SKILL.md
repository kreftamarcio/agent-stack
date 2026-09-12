---
name: quality-database-migration-rollback-idempotency-validator
description: "Validação da reversibilidade e idempotência de scripts de migração de banco de dados (up/down)."
domain: quality
status: unverified
source_repo: sheenabrantleybfl8f-png/ski@01bf1d9429af47e19301926412b9672b1ba8a751:.agents/skills/q1-agent-stack/modules/quality-database-migration-rollback-idempotency-validator/SKILL.md
license: MIT
---

# Quality Database Migration Rollback Idempotency Validator

Executa sequências de aplicação e reversão de migrações SQL (up -> down -> up) em banco temporário, conferindo se o esquema final resultante é estritamente idêntico ao estado inicial.

## 1. Gatilhos de Ativação & Recusa
- **Quando Usar:** Criação de novas migrações de banco em Prisma, TypeORM, Flyway, Alembic ou SQL puro.
- **Quando Recusar:** Bancos de dados NoSQL schemaless sem histórico estruturado de versões.

## 2. Contrato de Entrada e Saída (TypeScript / Zod)
```typescript
import { z } from "zod";

export const QualityDatabaseMigrationRollbackIdempotencyValidatorInputSchema = z.object({
  migrationUpScriptPath: z.string(),
  migrationDownScriptPath: z.string(),
  testDatabaseConnectionUri: z.string()
}).strict();

export const QualityDatabaseMigrationRollbackIdempotencyValidatorOutputSchema = z.object({
  migrationSuccessful: z.boolean(),
  rollbackSuccessful: z.boolean(),
  schemaIdenticalAfterCycle: z.boolean(),
  schemaDiffOutput: z.string().optional()
}).strict();

export type TQualityDatabaseMigrationRollbackIdempotencyValidatorInput = z.infer<typeof QualityDatabaseMigrationRollbackIdempotencyValidatorInputSchema>;
export type TQualityDatabaseMigrationRollbackIdempotencyValidatorOutput = z.infer<typeof QualityDatabaseMigrationRollbackIdempotencyValidatorOutputSchema>;
```

## 3. Procedimento de Execução & Algoritmo
1. Extrai o snapshot do esquema do banco de dados de teste antes da execução da migração.
2. Aplica a migração UP validando a criação correta de tabelas, colunas e índices.
3. Executa a migração DOWN revertendo todas as alterações realizadas.
4. Compara o esquema pós-reversão com o inicial, confirmando que nenhum resíduo órfão permaneceu.

## 4. Guardrails & Invariantes de Segurança
Proibir merge de migrações que não possuam script DOWN funcional e testado com sucesso.
