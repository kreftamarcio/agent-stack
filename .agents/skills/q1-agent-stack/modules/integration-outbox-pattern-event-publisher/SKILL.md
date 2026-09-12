---
name: integration-outbox-pattern-event-publisher
description: "Implementação do padrão Transactional Outbox para publicação atômica de eventos de integração com garantia de entrega at-least-once."
domain: integration
status: unverified
source_repo: kreftamarcio/q1-agent-stack@d2a5c2ad5635787568f419a5eac0d6ddc1995f2b:.agents/skills/q1-agent-stack/modules/integration-outbox-pattern-event-publisher/SKILL.md
license: MIT
---

# Integration Outbox Pattern Event Publisher

Grava alterações de negócio e eventos de integração correspondentes na mesma transação ACID do banco de dados relacional, utilizando um processo em segundo plano para despachar os eventos à fila de mensageria.

## 1. Gatilhos de Ativação & Recusa
- **Quando Usar:** Sistemas corporativos baseados em eventos que exigem consistência eventual estrita sem transações distribuídas bi-fásicas (2PC).
- **Quando Recusar:** Aplicações analíticas com tolerância a perdas de mensagens ou arquiteturas puramente orientadas a logs de CDC.

## 2. Contrato de Entrada e Saída (TypeScript / Zod)
```typescript
import { z } from "zod";

export const IntegrationOutboxPatternEventPublisherInputSchema = z.object({
  aggregateId: z.string(),
  eventType: z.string(),
  eventPayload: z.record(z.unknown()),
  targetTopic: z.string()
}).strict();

export const IntegrationOutboxPatternEventPublisherOutputSchema = z.object({
  outboxRecordId: z.string(),
  persistedAt: z.string(),
  isTransactionCommitted: z.boolean()
}).strict();

export type TIntegrationOutboxPatternEventPublisherInput = z.infer<typeof IntegrationOutboxPatternEventPublisherInputSchema>;
export type TIntegrationOutboxPatternEventPublisherOutput = z.infer<typeof IntegrationOutboxPatternEventPublisherOutputSchema>;
```

## 3. Procedimento de Execução & Algoritmo
1. Conecta o registro do evento de integração à transação ativa da entidade de negócio no banco de dados.
2. Insere a mensagem na tabela outbox com status pendente e identificador único de chave primária.
3. Confirma a transação do banco garantindo persistência simultânea de estado e intenção de comunicação.
4. O worker leitor da outbox consome os registros pendentes e publica nas filas com confirmação de entrega.

## 4. Guardrails & Invariantes de Segurança
Marcar o registro como processado somente após confirmação explícita de recebimento pelo broker de mensageria.
