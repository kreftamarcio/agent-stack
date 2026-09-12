---
name: integration-distributed-tracing-baggage-propagator
description: "Propagação segura de contexto de bagagem (W3C Baggage) através de fronteiras de serviço HTTP e RPC."
domain: integration
status: unverified
source_repo: kreftamarcio/q1-agent-stack@d2a5c2ad5635787568f419a5eac0d6ddc1995f2b:.agents/skills/q1-agent-stack/modules/integration-distributed-tracing-baggage-propagator/SKILL.md
license: MIT
---

# Integration Distributed Tracing Baggage Propagator

Transporta pares de chave-valor com metadados operacionais e comerciais (tenant ID, origem do usuário, modo de execução) ao longo da malha de microsserviços sem necessidade de alterar assinaturas de métodos intermediários.

## 1. Gatilhos de Ativação & Recusa
- **Quando Usar:** Rastreamento distribuído avançado, experimentos de A/B em microsserviços e governança de contexto corporativo.
- **Quando Recusar:** Transporte de credenciais, chaves criptográficas ou dados sensíveis que não devam transitar em cabeçalhos abertos.

## 2. Contrato de Entrada e Saída (TypeScript / Zod)
```typescript
import { z } from "zod";

export const IntegrationDistributedTracingBaggagePropagatorInputSchema = z.object({
  incomingBaggageHeader: z.string().optional(),
  contextItemsToInject: z.record(z.string()),
  maxBaggageEntriesLimit: z.number().int().positive().default(32)
}).strict();

export const IntegrationDistributedTracingBaggagePropagatorOutputSchema = z.object({
  propagatedBaggageHeader: z.string(),
  totalEntriesCount: z.number().int().nonnegative(),
  isHeaderSizeCompliant: z.boolean()
}).strict();

export type TIntegrationDistributedTracingBaggagePropagatorInput = z.infer<typeof IntegrationDistributedTracingBaggagePropagatorInputSchema>;
export type TIntegrationDistributedTracingBaggagePropagatorOutput = z.infer<typeof IntegrationDistributedTracingBaggagePropagatorOutputSchema>;
```

## 3. Procedimento de Execução & Algoritmo
1. Decodifica o cabeçalho Baggage recebido conforme a especificação W3C Baggage Header.
2. Mescla os itens existentes com os novos pares de metadados a serem injetados pelo serviço corrente.
3. Aplica restrições de tamanho total e número máximo de pares para prevenir cabeçalhos HTTP gigantes.
4. Serializa o cabeçalho codificado pronto para injeção nas requisições HTTP e gRPC a jusante.

## 4. Guardrails & Invariantes de Segurança
Bloquear estritamente a inclusão de chaves reservadas de segurança ou dados pessoais (PII) nos metadados de bagagem.
