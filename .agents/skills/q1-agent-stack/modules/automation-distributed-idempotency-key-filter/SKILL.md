---
name: automation-distributed-idempotency-key-filter
description: "Filtro de deduplicação distribuída baseado em chave de idempotência com TTL e bloqueio atômico de corrida."
domain: automation
status: unverified
source_repo: kreftamarcio/q1-agent-stack@aa7ea733ed4875fce085320d7b533bd724c10377:.agents/skills/q1-agent-stack/modules/automation-distributed-idempotency-key-filter/SKILL.md
license: MIT
---

# Automation Distributed Idempotency Key Filter

Garante semântica de execução estritamente única (exactly-once processing) para comandos concorrentes, registrando a chave de idempotência atomicamente em cache distribuído antes da execução.

## 1. Gatilhos de Ativação & Recusa
- **Quando Usar:** Cobranças financeiras, emissão de notas fiscais, disparo de emails transacionais e reservas.
- **Quando Recusar:** Consultas idempotentes de leitura (GET/HEAD) sem efeitos colaterais.

## 2. Contrato de Entrada e Saída (TypeScript / Zod)
```typescript
import { z } from "zod";

export const AutomationDistributedIdempotencyKeyFilterInputSchema = z.object({
  idempotencyKey: z.string(),
  scope: z.string(),
  ttlSeconds: z.number().int().positive().default(86400),
  payloadHash: z.string()
}).strict();

export const AutomationDistributedIdempotencyKeyFilterOutputSchema = z.object({
  isFirstOccurrence: z.boolean(),
  cachedResponsePayload: z.record(z.unknown()).optional(),
  status: z.enum(['NEW_EXECUTION', 'IN_PROGRESS', 'ALREADY_COMPLETED'])
}).strict();

export type TAutomationDistributedIdempotencyKeyFilterInput = z.infer<typeof AutomationDistributedIdempotencyKeyFilterInputSchema>;
export type TAutomationDistributedIdempotencyKeyFilterOutput = z.infer<typeof AutomationDistributedIdempotencyKeyFilterOutputSchema>;
```

## 3. Procedimento de Execução & Algoritmo
1. Computa a chave unificada concatenando o escopo do locatário com a idempotency key.
2. Executa operação atômica de inserção (SETNX) com TTL no armazenamento distribuído.
3. Se a chave já existir com status de conclusão, devolve a resposta prévia sem reprocessar.
4. Se estiver em progresso, bloqueia requisições duplicadas evitando race condition simultânea.

## 4. Guardrails & Invariantes de Segurança
Se o payload divergir de uma chave já cadastrada em progresso, abortar com erro de conflito 409.
