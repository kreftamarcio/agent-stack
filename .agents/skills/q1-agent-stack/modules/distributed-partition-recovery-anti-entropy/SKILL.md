---
name: distributed-partition-recovery-anti-entropy
description: "Reparo de divergências em réplicas distribuídas (Anti-Entropy Repair) utilizando árvores de Merkle para sincronização delta eficiente."
domain: distributed
status: unverified
source_repo: kreftamarcio/q1-agent-stack@0496f69a32d5e7500f4ab969569cdf95fbc4e4af:.agents/skills/q1-agent-stack/modules/distributed-partition-recovery-anti-entropy/SKILL.md
license: MIT
---

# Distributed Partition Recovery Anti Entropy

Compara hashes de sub-árvores Merkle entre réplicas para identificar exatamente quais partições divergiram sem transferir todo o dataset.

## 1. Gatilhos de Ativação & Recusa
- **Quando Usar:** Rotinas periódicas de reparo em background e recuperação de nós que retornaram de partições de rede prolongadas.
- **Quando Recusar:** Replicação síncrona de commit direto onde divergências são impossíveis por design do protocolo.

## 2. Contrato de Entrada e Saída (TypeScript / Zod)
```typescript
import { z } from "zod";

export const DistributedPartitionRecoveryAntiEntropyInputSchema = z.object({
  replicaA: z.string(),
  replicaB: z.string(),
  keyspaceRange: z.object({ start: z.number(), end: z.number() }),
  treeDepth: z.number().int().min(4).default(8)
}).strict();

export const DistributedPartitionRecoveryAntiEntropyOutputSchema = z.object({
  divergentRanges: z.array(z.object({ start: z.number(), end: z.number() })),
  keysRepaired: z.number().int().nonnegative(),
  bytesTransferred: z.number().int().nonnegative()
}).strict();

export type TDistributedPartitionRecoveryAntiEntropyInput = z.infer<typeof DistributedPartitionRecoveryAntiEntropyInputSchema>;
export type TDistributedPartitionRecoveryAntiEntropyOutput = z.infer<typeof DistributedPartitionRecoveryAntiEntropyOutputSchema>;
```

## 3. Procedimento de Execução & Algoritmo
1. Cada nó constrói uma árvore de Merkle sobre a faixa de dados especificada.
2. Os nós trocam e comparam o hash da raiz da árvore.
3. Se a raiz for idêntica, as réplicas estão em perfeita harmonia e o processo termina com custo O(1).
4. Se as raízes divergirem, descem recursivamente pelos ramos com hashes distintos até isolar os intervalos de chaves divergentes.
5. Transferem e sincronizam exclusivamente as chaves discordantes.

## 4. Guardrails & Invariantes de Segurança
O processo de reparo deve ser estrangulado (throttled) para não comprometer o tráfego de produção do nó.
