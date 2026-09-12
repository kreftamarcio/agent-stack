---
name: automation-stream-backpressure-buffer-drainer
description: "Mecanismo de controle de contrapressão (backpressure) com buffer deslizante para drenagem de streams assíncronos."
domain: automation
status: unverified
source_repo: kreftamarcio/q1-agent-stack@aa7ea733ed4875fce085320d7b533bd724c10377:.agents/skills/q1-agent-stack/modules/automation-stream-backpressure-buffer-drainer/SKILL.md
license: MIT
---

# Automation Stream Backpressure Buffer Drainer

Monitora a vazão de ingestão de eventos e a capacidade de processamento dos consumidores adjacentes, pausando a fonte e persistindo picos em disco para prevenir exaustão de memória (OOM).

## 1. Gatilhos de Ativação & Recusa
- **Quando Usar:** Ingestão contínua de telemetria, clickstream ou webhooks de alto volume de tráfego.
- **Quando Recusar:** Chamadas de baixa frequência onde uma fila simples em memória é suficiente.

## 2. Contrato de Entrada e Saída (TypeScript / Zod)
```typescript
import { z } from "zod";

export const AutomationStreamBackpressureBufferDrainerInputSchema = z.object({
  currentIngestionRate: z.number().nonnegative(),
  consumerCapacityRate: z.number().positive(),
  bufferHighWatermark: z.number().positive(),
  bufferLowWatermark: z.number().positive()
}).strict();

export const AutomationStreamBackpressureBufferDrainerOutputSchema = z.object({
  backpressureActive: z.boolean(),
  bufferDrainAction: z.enum(['PAUSE_SOURCE', 'DRAIN_TO_DISK', 'RESUME_SOURCE', 'DIRECT_FORWARD']),
  currentPendingItems: z.number().int().nonnegative()
}).strict();

export type TAutomationStreamBackpressureBufferDrainerInput = z.infer<typeof AutomationStreamBackpressureBufferDrainerInputSchema>;
export type TAutomationStreamBackpressureBufferDrainerOutput = z.infer<typeof AutomationStreamBackpressureBufferDrainerOutputSchema>;
```

## 3. Procedimento de Execução & Algoritmo
1. Compara a taxa instantânea de chegada de eventos com a taxa de esgotamento do consumidor.
2. Se o buffer ultrapassar a marca d'água superior (high watermark), sinaliza contrapressão à fonte.
3. Drena excedentes para armazenamento secundário estruturado com transações sequenciais.
4. Ao atingir a marca d'água inferior (low watermark), restaura a velocidade normal do stream.

## 4. Guardrails & Invariantes de Segurança
Garantir que a transição de pausa para retomada utilize histerese evitando oscilação contínua (flapping).
