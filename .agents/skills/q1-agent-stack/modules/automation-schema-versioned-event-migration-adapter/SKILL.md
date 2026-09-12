---
name: automation-schema-versioned-event-migration-adapter
description: "Adaptador de versões de esquemas de eventos para migração e compatibilidade com leitores legados."
domain: automation
status: unverified
source_repo: kreftamarcio/q1-agent-stack@aa7ea733ed4875fce085320d7b533bd724c10377:.agents/skills/q1-agent-stack/modules/automation-schema-versioned-event-migration-adapter/SKILL.md
license: MIT
---

# Automation Schema Versioned Event Migration Adapter

Transforma e projeta cargas de eventos de versões anteriores (v1, v2) para a versão corrente (v3) em tempo de consumo, permitindo evolução de schemas sem quebra de consumidores em produção.

## 1. Gatilhos de Ativação & Recusa
- **Quando Usar:** Evolução contínua de esquemas de eventos em sistemas distribuídos de longa duração.
- **Quando Recusar:** Sistemas de schema monolíticos fechados onde consumidores e produtores são atualizados simultaneamente.

## 2. Contrato de Entrada e Saída (TypeScript / Zod)
```typescript
import { z } from "zod";

export const AutomationSchemaVersionedEventMigrationAdapterInputSchema = z.object({
  incomingPayload: z.record(z.unknown()),
  sourceSchemaVersion: z.string(),
  targetSchemaVersion: z.string(),
  migrationRuleName: z.string()
}).strict();

export const AutomationSchemaVersionedEventMigrationAdapterOutputSchema = z.object({
  adaptedPayload: z.record(z.unknown()),
  wasTransformationApplied: z.boolean(),
  appliedDefaultFields: z.array(z.string()),
  isValidUnderTargetSchema: z.boolean()
}).strict();

export type TAutomationSchemaVersionedEventMigrationAdapterInput = z.infer<typeof AutomationSchemaVersionedEventMigrationAdapterInputSchema>;
export type TAutomationSchemaVersionedEventMigrationAdapterOutput = z.infer<typeof AutomationSchemaVersionedEventMigrationAdapterOutputSchema>;
```

## 3. Procedimento de Execução & Algoritmo
1. Inspeciona o cabeçalho de versão do evento identificando se é necessária transformação.
2. Executa a cadeia de adaptadores mapeando campos renomeados, tipos alterados e preenchendo novos defaults.
3. Valida a estrutura transformada contra o schema Zod da versão de destino requerida.
4. Repassa o objeto devidamente formatado ao pipeline de processamento de negócio.

## 4. Guardrails & Invariantes de Segurança
Rejeitar eventos de versões depreciadas cujo suporte já tenha sido oficialmente descontinuado.
