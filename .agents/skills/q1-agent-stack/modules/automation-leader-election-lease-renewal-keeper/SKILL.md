---
name: automation-leader-election-lease-renewal-keeper
description: "Controle de eleição de líder distribuído com renovação periódica de arrendamento (lease) e detecção de nós mortos."
domain: automation
status: unverified
source_repo: kreftamarcio/q1-agent-stack@aa7ea733ed4875fce085320d7b533bd724c10377:.agents/skills/q1-agent-stack/modules/automation-leader-election-lease-renewal-keeper/SKILL.md
license: MIT
---

# Automation Leader Election Lease Renewal Keeper

Assegura que exatamente uma instância de um worker execute tarefas críticas de automação não-paralelizáveis através de locks distribuídos com lease renovável em armazenamento compartilhado (Redis/etcd).

## 1. Gatilhos de Ativação & Recusa
- **Quando Usar:** Agendadores centrais, geradores de faturas mensais e coordenadores de sincronização.
- **Quando Recusar:** Processamento concorrente e distribuído de filas onde qualquer nó pode consumir mensagens.

## 2. Contrato de Entrada e Saída (TypeScript / Zod)
```typescript
import { z } from "zod";

export const AutomationLeaderElectionLeaseRenewalKeeperInputSchema = z.object({
  nodeIdentifier: z.string(),
  leaseResourceKey: z.string(),
  leaseDurationSeconds: z.number().int().positive().default(15),
  heartbeatIntervalSeconds: z.number().int().positive().default(5)
}).strict();

export const AutomationLeaderElectionLeaseRenewalKeeperOutputSchema = z.object({
  isCurrentLeader: z.boolean(),
  leaseExpiresAtEpoch: z.number().positive(),
  nextHeartbeatDueInSeconds: z.number().positive(),
  fencingToken: z.number().int().positive()
}).strict();

export type TAutomationLeaderElectionLeaseRenewalKeeperInput = z.infer<typeof AutomationLeaderElectionLeaseRenewalKeeperInputSchema>;
export type TAutomationLeaderElectionLeaseRenewalKeeperOutput = z.infer<typeof AutomationLeaderElectionLeaseRenewalKeeperOutputSchema>;
```

## 3. Procedimento de Execução & Algoritmo
1. Tenta adquirir o lease do recurso utilizando operação atômica de inserção condicionada à expiração prévia.
2. Ao obter a liderança, incrementa monotonicamente o token de esgrima (fencing token) associado.
3. Dispara rotina de heartbeat a cada intervalo de segurança para renovar o TTL do lease ativo.
4. Se o nó falhar na renovação consecutiva, abdica da liderança permitindo que outro nó assuma o papel.

## 4. Guardrails & Invariantes de Segurança
O intervalo de batimento cardíaco deve ser no máximo um terço da duração total do lease.
