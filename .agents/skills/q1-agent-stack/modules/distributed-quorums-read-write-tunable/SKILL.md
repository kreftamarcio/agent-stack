---
name: distributed-quorums-read-write-tunable
description: "Configuração dinâmica de quóruns de leitura e escrita ajustáveis (N, R, W) para equilíbrio entre latência, consistência e tolerância a partições."
domain: distributed
status: unverified
source_repo: kreftamarcio/q1-agent-stack@0496f69a32d5e7500f4ab969569cdf95fbc4e4af:.agents/skills/q1-agent-stack/modules/distributed-quorums-read-write-tunable/SKILL.md
license: MIT
---

# Distributed Quorums Read Write Tunable

Implementa o modelo de consistência de quórum onde R + W > N garante leitura do dado mais atualizado.

## 1. Gatilhos de Ativação & Recusa
- **Quando Usar:** Clusters Dynamo-style (Cassandra/ScyllaDB) com requisitos variados por tipo de carga de trabalho.
- **Quando Recusar:** Bancos relacionais centralizados tradicionais com replicação síncrona de nó único.

## 2. Contrato de Entrada e Saída (TypeScript / Zod)
```typescript
import { z } from "zod";

export const DistributedQuorumsReadWriteTunableInputSchema = z.object({
  replicationFactorN: z.number().int().min(3),
  consistencyLevel: z.enum(["ONE", "QUORUM", "ALL", "LOCAL_QUORUM"]),
  operation: z.enum(["READ", "WRITE"])
}).strict();

export const DistributedQuorumsReadWriteTunableOutputSchema = z.object({
  requiredAcks: z.number().int().positive(),
  strictConsistencyGuaranteed: z.boolean(),
  toleranceNodesDown: z.number().int().nonnegative()
}).strict();

export type TDistributedQuorumsReadWriteTunableInput = z.infer<typeof DistributedQuorumsReadWriteTunableInputSchema>;
export type TDistributedQuorumsReadWriteTunableOutput = z.infer<typeof DistributedQuorumsReadWriteTunableOutputSchema>;
```

## 3. Procedimento de Execução & Algoritmo
1. Determina N réplicas designadas para a chave no anel de hash.
2. Se consistencyLevel='ONE', requiredAcks=1.
3. Se consistencyLevel='QUORUM', requiredAcks = floor(N / 2) + 1.
4. Se consistencyLevel='ALL', requiredAcks = N.
5. Verifica se R + W > N para atestar se consistência forte é garantida matematicamente.

## 4. Guardrails & Invariantes de Segurança
Para consistência forte irrefutável, tanto a leitura quanto a escrita devem exigir no mínimo QUORUM.
