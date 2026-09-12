---
name: automation-zero-loss-in-memory-queue-spiller
description: "Transbordador (spiller) de fila em memória para disco com proteção contra perda de dados sob picos de carga."
domain: automation
status: unverified
source_repo: kreftamarcio/q1-agent-stack@aa7ea733ed4875fce085320d7b533bd724c10377:.agents/skills/q1-agent-stack/modules/automation-zero-loss-in-memory-queue-spiller/SKILL.md
license: MIT
---

# Automation Zero Loss In Memory Queue Spiller

Monitora o uso de memória da fila de eventos em tempo real, vertendo (spilling) mensagens para arquivos em disco quando a pressão de memória atinge níveis de risco, garantindo zero descarte de eventos.

## 1. Gatilhos de Ativação & Recusa
- **Quando Usar:** Workers locais submetidos a rajadas súbitas de tráfego que excedem a memória RAM alocada.
- **Quando Recusar:** Sistemas equipados com brokers externos de alta capacidade persistentes (Kafka/RabbitMQ).

## 2. Contrato de Entrada e Saída (TypeScript / Zod)
```typescript
import { z } from "zod";

export const AutomationZeroLossInMemoryQueueSpillerInputSchema = z.object({
  currentRamUsageBytes: z.number().positive(),
  ramThresholdBytes: z.number().positive(),
  pendingQueueLength: z.number().int().positive()
}).strict();

export const AutomationZeroLossInMemoryQueueSpillerOutputSchema = z.object({
  isSpillActive: z.boolean(),
  itemsSpilledToDiskCount: z.number().int().nonnegative(),
  spillFilePath: z.string().optional(),
  memoryReclaimedBytes: z.number().nonnegative()
}).strict();

export type TAutomationZeroLossInMemoryQueueSpillerInput = z.infer<typeof AutomationZeroLossInMemoryQueueSpillerInputSchema>;
export type TAutomationZeroLossInMemoryQueueSpillerOutput = z.infer<typeof AutomationZeroLossInMemoryQueueSpillerOutputSchema>;
```

## 3. Procedimento de Execução & Algoritmo
1. Compara a memória consumida pelo processo com o teto de segurança configurado para o worker.
2. Se o teto for ultrapassado, comuta para o modo de derramamento (spill mode) ativando gravação em disco.
3. Serializa o lote de mensagens excedentes em arquivos temporários sequenciais protegidos por checksum.
4. Remove as mensagens da RAM recuperando espaço e agenda a leitura do disco assim que a pressão baixar.

## 4. Guardrails & Invariantes de Segurança
Validar os dados em disco com checksum antes de remover as mensagens da memória RAM.
