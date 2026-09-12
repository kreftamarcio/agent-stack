---
name: quality-ephemeral-test-database-lifecycle-cleaner
description: "Gerenciamento de ciclo de vida de bancos de dados efêmeros com isolamento e destruição garantida."
domain: quality
status: unverified
source_repo: sheenabrantleybfl8f-png/ski@01bf1d9429af47e19301926412b9672b1ba8a751:.agents/skills/q1-agent-stack/modules/quality-ephemeral-test-database-lifecycle-cleaner/SKILL.md
license: MIT
---

# Quality Ephemeral Test Database Lifecycle Cleaner

Provisiona bancos de dados ou esquemas isolados para cada worker de teste em execução concorrente, aplicando migrações e garantindo sua destruição limpa mesmo em caso de falha.

## 1. Gatilhos de Ativação & Recusa
- **Quando Usar:** Testes de integração concorrentes que utilizam bancos relacionais reais (PostgreSQL, MySQL).
- **Quando Recusar:** Bancos em memória mockados que não persistem dados no disco ou socket.

## 2. Contrato de Entrada e Saída (TypeScript / Zod)
```typescript
import { z } from "zod";

export const QualityEphemeralTestDatabaseLifecycleCleanerInputSchema = z.object({
  workerId: z.string(),
  baseDatabaseUri: z.string(),
  isolationStrategy: z.enum(["SEPARATE_DATABASE", "SCHEMA_PER_WORKER", "TRANSACTION_ROLLBACK"])
}).strict();

export const QualityEphemeralTestDatabaseLifecycleCleanerOutputSchema = z.object({
  ephemeralDbName: z.string(),
  provisioningTimeMs: z.number().nonnegative(),
  cleanedSuccessfully: z.boolean(),
  activeConnectionsKilled: z.number().int().nonnegative()
}).strict();

export type TQualityEphemeralTestDatabaseLifecycleCleanerInput = z.infer<typeof QualityEphemeralTestDatabaseLifecycleCleanerInputSchema>;
export type TQualityEphemeralTestDatabaseLifecycleCleanerOutput = z.infer<typeof QualityEphemeralTestDatabaseLifecycleCleanerOutputSchema>;
```

## 3. Procedimento de Execução & Algoritmo
1. Gera um identificador único de esquema ou banco para o worker de teste em execução.
2. Constrói o banco efêmero e aplica a esteira de migrações canônicas de forma acelerada.
3. Conecta a suíte de testes com isolamento completo de concorrência.
4. No encerramento, encerra conexões ativas forçadamente e remove o banco efêmero do servidor.

## 4. Guardrails & Invariantes de Segurança
Registrar tratadores de sinais de término de processo (SIGINT/SIGTERM) garantindo a destruição do banco em crashes.
