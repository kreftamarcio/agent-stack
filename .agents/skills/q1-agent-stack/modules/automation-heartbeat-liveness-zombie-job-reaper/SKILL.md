---
name: automation-heartbeat-liveness-zombie-job-reaper
description: "Ceifador de tarefas zumbis baseado em monitoramento de batimento cardíaco (heartbeat liveness)."
domain: automation
status: unverified
source_repo: kreftamarcio/q1-agent-stack@aa7ea733ed4875fce085320d7b533bd724c10377:.agents/skills/q1-agent-stack/modules/automation-heartbeat-liveness-zombie-job-reaper/SKILL.md
license: MIT
---

# Automation Heartbeat Liveness Zombie Job Reaper

Monitora o envio regular de sinais de vida de workers responsáveis por tarefas longas, detectando instâncias que falharam silenciosamente e liberando os recursos para reprocessamento imediato.

## 1. Gatilhos de Ativação & Recusa
- **Quando Usar:** Execução de tarefas pesadas em instâncias spot ou em infraestrutura sujeita a preemptividade.
- **Quando Recusar:** Tarefas curtas com tempo de execução inferior ao intervalo de batimento cardíaco.

## 2. Contrato de Entrada e Saída (TypeScript / Zod)
```typescript
import { z } from "zod";

export const AutomationHeartbeatLivenessZombieJobReaperInputSchema = z.object({
  jobIdentifier: z.string(),
  lastHeartbeatReceivedAtUtc: z.string(),
  heartbeatTimeoutGracePeriodSeconds: z.number().int().positive().default(60),
  currentCheckTimestampUtc: z.string()
}).strict();

export const AutomationHeartbeatLivenessZombieJobReaperOutputSchema = z.object({
  isZombieDetected: z.boolean(),
  actionTaken: z.enum(['NONE_HEALTHY', 'RELEASED_FOR_RETRY', 'MOVED_TO_FAILED']),
  secondsSinceLastHeartbeat: z.number().positive(),
  reapAuditRecordId: z.string()
}).strict();

export type TAutomationHeartbeatLivenessZombieJobReaperInput = z.infer<typeof AutomationHeartbeatLivenessZombieJobReaperInputSchema>;
export type TAutomationHeartbeatLivenessZombieJobReaperOutput = z.infer<typeof AutomationHeartbeatLivenessZombieJobReaperOutputSchema>;
```

## 3. Procedimento de Execução & Algoritmo
1. Compara a timestamp do último batimento cardíaco registrado com o horário de checagem corrente.
2. Se a diferença temporal exceder a tolerância configurada, conclui que o trabalhador falhou silenciosamente.
3. Libera o bloqueio da tarefa no banco e incrementa o contador de tentativas de execução.
4. Notifica a esteira de orquestração para reenfileirar o trabalho para um novo trabalhador saudável.

## 4. Guardrails & Invariantes de Segurança
Garantir tolerância mínima de 3 períodos de heartbeat para evitar falsos positivos por lentidão de rede.
