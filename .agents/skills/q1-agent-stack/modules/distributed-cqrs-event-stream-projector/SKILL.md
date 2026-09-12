---
name: distributed-cqrs-event-stream-projector
description: "Projeção assíncrona de eventos de domínio em modelos de leitura otimizados com controle de offset e idempotência estrita."
domain: distributed
status: unverified
source_repo: kreftamarcio/q1-agent-stack@0496f69a32d5e7500f4ab969569cdf95fbc4e4af:.agents/skills/q1-agent-stack/modules/distributed-cqrs-event-stream-projector/SKILL.md
license: MIT
---

# Distributed Cqrs Event Stream Projector

Consome streams de eventos imutáveis e atualiza views de consulta denormalizadas desacopladas do modelo de escrita.

## 1. Gatilhos de Ativação & Recusa
- **Quando Usar:** Sistemas com alta assimetria de leitura/escrita e necessidade de consultas complexas sem sobrecarregar o OLTP.
- **Quando Recusar:** Sistemas CRUD simples onde modelo relacional direto atende sem custo de sincronia assíncrona.

## 2. Contrato de Entrada e Saída (TypeScript / Zod)
```typescript
import { z } from "zod";

export const DistributedCqrsEventStreamProjectorInputSchema = z.object({
  eventStream: z.string(),
  lastCommittedOffset: z.number().int().nonnegative(),
  events: z.array(z.object({
    eventId: z.string().uuid(),
    offset: z.number().int().positive(),
    eventType: z.string(),
    payload: z.record(z.any())
  })).min(1)
}).strict();

export const DistributedCqrsEventStreamProjectorOutputSchema = z.object({
  newOffset: z.number().int().nonnegative(),
  projectedCount: z.number().int().nonnegative(),
  skippedDuplicates: z.number().int().nonnegative()
}).strict();

export type TDistributedCqrsEventStreamProjectorInput = z.infer<typeof DistributedCqrsEventStreamProjectorInputSchema>;
export type TDistributedCqrsEventStreamProjectorOutput = z.infer<typeof DistributedCqrsEventStreamProjectorOutputSchema>;
```

## 3. Procedimento de Execução & Algoritmo
1. Valida se o offset dos eventos é estritamente maior que lastCommittedOffset.
2. Para cada evento, verifica em tabela de deduplicação se eventId já foi aplicado.
3. Aplica a mutação no modelo de leitura dentro de transação atômica.
4. Persiste o novo offset processado garantindo semântica at-least-once com idempotência de aplicação.

## 4. Guardrails & Invariantes de Segurança
Tabelas de projeção de leitura devem registrar o offset do último evento aplicado para recuperação pós-falha.
