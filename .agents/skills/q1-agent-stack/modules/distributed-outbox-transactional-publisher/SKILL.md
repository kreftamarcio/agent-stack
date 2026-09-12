---
name: distributed-outbox-transactional-publisher
description: "Padrão Transactional Outbox para publicação atômica garantida em message brokers sem dependência de transações distribuídas 2PC."
domain: distributed
status: unverified
source_repo: sheenabrantleybfl8f-png/ski@0496f69a32d5e7500f4ab969569cdf95fbc4e4af:.agents/skills/q1-agent-stack/modules/distributed-outbox-transactional-publisher/SKILL.md
license: MIT
---

# Distributed Outbox Transactional Publisher

Grava eventos de negócio na tabela local outbox na mesma transação ACID dos dados de domínio, desacoplando o envio remoto.

## 1. Gatilhos de Ativação & Recusa
- **Quando Usar:** Comunicação orientada a eventos entre microsserviços garantindo que nenhum evento seja perdido em crash pós-commit.
- **Quando Recusar:** Cenários de logging volátil ou métricas que toleram perda esporádica sem impacto transacional.

## 2. Contrato de Entrada e Saída (TypeScript / Zod)
```typescript
import { z } from "zod";

export const DistributedOutboxTransactionalPublisherInputSchema = z.object({
  aggregateId: z.string(),
  eventType: z.string(),
  payload: z.record(z.any()),
  targetTopic: z.string()
}).strict();

export const DistributedOutboxTransactionalPublisherOutputSchema = z.object({
  outboxId: z.string().uuid(),
  persistedInTx: z.boolean(),
  status: z.literal("PENDING")
}).strict();

export type TDistributedOutboxTransactionalPublisherInput = z.infer<typeof DistributedOutboxTransactionalPublisherInputSchema>;
export type TDistributedOutboxTransactionalPublisherOutput = z.infer<typeof DistributedOutboxTransactionalPublisherOutputSchema>;
```

## 3. Procedimento de Execução & Algoritmo
1. Inicia transação no banco de dados da aplicação.
2. Executa a alteração na tabela de negócio.
3. Insere registro na tabela 'outbox' com payload, tópico, status='PENDING' e timestamp na MESMA transação.
4. Comita a transação; o publisher assíncrono (ou CDC) lê a outbox e despacha ao message broker.

## 4. Guardrails & Invariantes de Segurança
O envio ao broker NUNCA deve ocorrer dentro da transação do banco de dados relacional.
