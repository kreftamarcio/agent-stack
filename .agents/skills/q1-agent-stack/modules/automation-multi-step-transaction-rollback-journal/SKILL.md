---
name: automation-multi-step-transaction-rollback-journal
description: "Diário de bordo transacional para registro e reversão confiável de passos de automação multi-etapas."
domain: automation
status: unverified
source_repo: kreftamarcio/q1-agent-stack@aa7ea733ed4875fce085320d7b533bd724c10377:.agents/skills/q1-agent-stack/modules/automation-multi-step-transaction-rollback-journal/SKILL.md
license: MIT
---

# Automation Multi Step Transaction Rollback Journal

Registra atomicamente cada ação concluída, os dados modificados e as instruções reversas de compensação em diário imutável, permitindo auditoria forense e recuperação confiável de desastres.

## 1. Gatilhos de Ativação & Recusa
- **Quando Usar:** Fluxos complexos com múltiplos nós de escrita em serviços de terceiros e bancos de dados.
- **Quando Recusar:** Pipelines de leitura analítica sem mutação de estado em sistemas externos.

## 2. Contrato de Entrada e Saída (TypeScript / Zod)
```typescript
import { z } from "zod";

export const AutomationMultiStepTransactionRollbackJournalInputSchema = z.object({
  transactionJournalId: z.string(),
  stepActionExecuted: z.string(),
  modifiedEntitiesSummary: z.array(z.string()),
  compensationPayload: z.record(z.unknown())
}).strict();

export const AutomationMultiStepTransactionRollbackJournalOutputSchema = z.object({
  journalEntryRecorded: z.boolean(),
  journalSequenceNumber: z.number().int().positive(),
  currentIntegrityChecksum: z.string(),
  isRollbackReady: z.boolean()
}).strict();

export type TAutomationMultiStepTransactionRollbackJournalInput = z.infer<typeof AutomationMultiStepTransactionRollbackJournalInputSchema>;
export type TAutomationMultiStepTransactionRollbackJournalOutput = z.infer<typeof AutomationMultiStepTransactionRollbackJournalOutputSchema>;
```

## 3. Procedimento de Execução & Algoritmo
1. Grava no diário de bordo a descrição do passo recém-executado antes de iniciar a etapa subsequente.
2. Anexa os parâmetros exatos necessários para desexecutar a ação em caso de necessidade de rollback.
3. Atualiza o checksum de integridade da sequência de passos garantindo ordenação cronológica imutável.
4. Em caso de falha catastrófica, o motor lê o diário em ordem reversa e aplica as compensações com precisão.

## 4. Guardrails & Invariantes de Segurança
O diário transacional deve ser persistido em armazenamento com garantia de durabilidade síncrona.
