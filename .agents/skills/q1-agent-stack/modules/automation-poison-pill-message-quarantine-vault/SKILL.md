---
name: automation-poison-pill-message-quarantine-vault
description: "Isolamento e quarentena de mensagens envenenadas (poison pills) que provocam travamento ou crashes repetidos."
domain: automation
status: unverified
source_repo: kreftamarcio/q1-agent-stack@aa7ea733ed4875fce085320d7b533bd724c10377:.agents/skills/q1-agent-stack/modules/automation-poison-pill-message-quarantine-vault/SKILL.md
license: MIT
---

# Automation Poison Pill Message Quarantine Vault

Detecta mensagens de formato malicioso ou atípico que causam o crash imediato do processo worker assim que são consumidas, movendo-as imediatamente para cofre de quarentena sem derrubar a infraestrutura.

## 1. Gatilhos de Ativação & Recusa
- **Quando Usar:** Filas públicas ou canais de ingestão sujeitos a mensagens com payloads maliciosos ou bugs de parser.
- **Quando Recusar:** Erros comuns de regras de negócio tratáveis por validação de schema ordinária.

## 2. Contrato de Entrada e Saída (TypeScript / Zod)
```typescript
import { z } from "zod";

export const AutomationPoisonPillMessageQuarantineVaultInputSchema = z.object({
  messageId: z.string(),
  messageHash: z.string(),
  crashCounter: z.number().int().positive(),
  lastCrashExceptionSummary: z.string()
}).strict();

export const AutomationPoisonPillMessageQuarantineVaultOutputSchema = z.object({
  isQuarantined: z.boolean(),
  quarantineVaultReference: z.string(),
  quarantinedAtUtc: z.string(),
  securityAuditAlertEmitted: z.boolean()
}).strict();

export type TAutomationPoisonPillMessageQuarantineVaultInput = z.infer<typeof AutomationPoisonPillMessageQuarantineVaultInputSchema>;
export type TAutomationPoisonPillMessageQuarantineVaultOutput = z.infer<typeof AutomationPoisonPillMessageQuarantineVaultOutputSchema>;
```

## 3. Procedimento de Execução & Algoritmo
1. Consulta o registro de falhas catastróficas associado ao identificador e hash da mensagem.
2. Se o contador de crashes para a mesma mensagem atingir o limite (ex: 2 crashes), intercepta o consumo.
3. Transfere a mensagem atomicamente para o cofre de quarentena isolado acompanhada do trace da falha.
4. Remove a mensagem da fila ativa permitindo que os workers continuem operando normalmente.

## 4. Guardrails & Invariantes de Segurança
Registrar evento de segurança com severidade crítica a cada mensagem enviada para a quarentena.
