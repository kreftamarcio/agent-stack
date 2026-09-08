---
name: distributed-saga-resilience
description: Padrão Saga distribuído para transações de longa duração em agentes autônomos, lógica de compensação reversível, streaming em tempo real com watermarks e coerência de cache distribuído.
category: "Coding, DevOps & Infra"
---

# Q1 Skill: Distributed Saga & Resilience Engine

## 1. Visão Geral
Gerencia transações distribuídas entre múltiplos micro-serviços, agentes e APIs externas sem bloquear recursos, garantindo consistência eventual e reversão automática através de ações compensatórias.

## 2. Invariantes de Resiliência
1. **Padrão Saga (Orquestrada & Coreografada):**
   - Cada passo da transação possui uma ação compensatória idempotente obrigatória em caso de falha a jusante.
2. **Semântica Exactly-Once em Streams:**
   - Processamento com suporte a janelas temporais, late arrivals e watermarks determinísticos.
3. **Coerência de Cache Distribuído:**
   - Invalidação baseada em tags e eventos atômicos para prevenir leitura de dados defasados por agentes.
4. **Rate Limiting Multi-Algorítmico:**
   - Proteção de APIs downstream utilizando Sliding Window Log e Token Bucket distribuídos.

## 3. Schema de Transação Saga (Zod)
```typescript
import { z } from "zod";

export const SagaStepSchema = z.object({
  stepId: z.string().uuid(),
  name: z.string(),
  executePayload: z.record(z.unknown()),
  compensatePayload: z.record(z.unknown()),
  status: z.enum(["pending", "executed", "compensated", "failed"]),
  retryCount: z.number().int().nonnegative().max(3),
});
```

## 4. Pacotes Monorepo Conectados
- [`@q1digital/saga-orchestrator`](packages/distributed/saga-orchestrator)
- [`@q1digital/stream-processor`](packages/distributed/stream-processor)
- [`@q1digital/rate-limiter-pro`](packages/distributed/rate-limiter-pro)
- [`@q1digital/cache-invalidator`](packages/distributed/cache-invalidator)
- [`@q1digital/data-lakehouse`](packages/distributed/data-lakehouse)



## Validação da skill
1. Execução de transação distribuída multi-etapa com avanço ordenado de passos.
2. Falha em passo intermediário dispara compensações reversas em ordem LIFO.
3. Chave de idempotência impede execução duplicada de passos de compensação.


## Quando usar (Triggers de Ativação)
- Ative esta skill quando a tarefa envolver orquestração, auditoria ou governança de distributed-saga-resilience.
- Utilize em fluxos de execução autônoma onde garantias determinísticas e fail-closed forem obrigatórias.
