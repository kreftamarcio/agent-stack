---
name: distributed-vector-clocks-ordering
description: "Rastreamento de causalidade e detecção de atualizações concorrentes em nós distribuídos sem relógio físico sincronizado via relógios vetoriais."
domain: distributed
status: unverified
source_repo: kreftamarcio/q1-agent-stack@0496f69a32d5e7500f4ab969569cdf95fbc4e4af:.agents/skills/q1-agent-stack/modules/distributed-vector-clocks-ordering/SKILL.md
license: MIT
---

# Distributed Vector Clocks Ordering

Estrutura de dados vetorial onde cada nó incrementa sua coordenada lógica e compara dominância para detectar concorrência.

## 1. Gatilhos de Ativação & Recusa
- **Quando Usar:** Detecção de divergências e sincronização de réplicas em sistemas Dynamo-style e bancos NoSQL chave-valor.
- **Quando Recusar:** Sistemas centralizados com timestamp sequencial monotônico global.

## 2. Contrato de Entrada e Saída (TypeScript / Zod)
```typescript
import { z } from "zod";

export const DistributedVectorClocksOrderingInputSchema = z.object({
  localNodeId: z.string(),
  currentClock: z.record(z.number().int().nonnegative()),
  incomingClock: z.record(z.number().int().nonnegative())
}).strict();

export const DistributedVectorClocksOrderingOutputSchema = z.object({
  relation: z.enum(["BEFORE", "AFTER", "EQUAL", "CONCURRENT"]),
  mergedClock: z.record(z.number().int().nonnegative())
}).strict();

export type TDistributedVectorClocksOrderingInput = z.infer<typeof DistributedVectorClocksOrderingInputSchema>;
export type TDistributedVectorClocksOrderingOutput = z.infer<typeof DistributedVectorClocksOrderingOutputSchema>;
```

## 3. Procedimento de Execução & Algoritmo
1. Compara ponto a ponto as coordenadas do relógio local e do recebido.
2. Se local domina todas as chaves, relation='AFTER'. Se recebido domina, relation='BEFORE'.
3. Se nenhum domina integralmente, detecta-se conflito causal concorrente (relation='CONCURRENT').
4. Faz merge computando max(v1[k], v2[k]) para todas as chaves.

## 4. Guardrails & Invariantes de Segurança
Jamais descartar versões concorrentes automaticamente sem acionar resolvedor de conflito.
