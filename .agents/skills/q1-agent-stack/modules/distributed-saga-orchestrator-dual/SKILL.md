---
name: distributed-saga-orchestrator-dual
description: "Orquestração de transações longas em microsserviços com execução sequencial e compensação reversa automática em falhas. Usar em operações multi-serviço sem suporte a 2PC nativo."
domain: distributed
status: unverified
source_repo: kreftamarcio/q1-agent-stack@0496f69a32d5e7500f4ab969569cdf95fbc4e4af:.agents/skills/q1-agent-stack/modules/distributed-saga-orchestrator-dual/SKILL.md
license: MIT
---

# Distributed Saga Orchestrator Dual

Máquina de estados de orquestração de saga com log de execução e disparador de compensações reversas idempotentes.

## 1. Gatilhos de Ativação & Recusa
- **Quando Usar:** Workflows distribuídos de pagamento, reserva e provisionamento com múltiplos bancos independentes.
- **Quando Recusar:** Transações atômicas de curtíssima duração em um único cluster de banco de dados ACID.

## 2. Contrato de Entrada e Saída (TypeScript / Zod)
```typescript
import { z } from "zod";

export const DistributedSagaOrchestratorDualInputSchema = z.object({
  sagaId: z.string().uuid(),
  steps: z.array(z.object({
    stepId: z.string(),
    actionEndpoint: z.string().url(),
    compensateEndpoint: z.string().url(),
    payload: z.record(z.any())
  })).min(1)
}).strict();

export const DistributedSagaOrchestratorDualOutputSchema = z.object({
  status: z.enum(["COMPLETED", "COMPENSATED", "FAILED"]),
  executedSteps: z.array(z.string()),
  compensatedSteps: z.array(z.string()),
  error: z.string().nullable()
}).strict();

export type TDistributedSagaOrchestratorDualInput = z.infer<typeof DistributedSagaOrchestratorDualInputSchema>;
export type TDistributedSagaOrchestratorDualOutput = z.infer<typeof DistributedSagaOrchestratorDualOutputSchema>;
```

## 3. Procedimento de Execução & Algoritmo
1. Registra o início da saga e seu identificador persistente.
2. Executa cada etapa sequencialmente aguardando confirmação (200 OK).
3. Em caso de falha transitória com timeout esgotado, aciona a cadeia de compensações em ordem estritamente reversa.
4. Cada endpoint de compensação deve ser invocado com idempotência garantida.

## 4. Guardrails & Invariantes de Segurança
Endpoints de compensação devem ser 100% idempotentes e nunca falhar silenciosamente.
