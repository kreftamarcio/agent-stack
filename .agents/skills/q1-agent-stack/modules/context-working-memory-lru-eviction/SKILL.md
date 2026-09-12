---
name: context-working-memory-lru-eviction
description: "Gerenciamento de memória de curto prazo com política de despejo LRU baseada em frequência de citação causal."
domain: context
status: unverified
source_repo: sheenabrantleybfl8f-png/ski@ce3c5c2a386bafedd05ab1500a5a18ed8aed3a18:.agents/skills/q1-agent-stack/modules/context-working-memory-lru-eviction/SKILL.md
license: MIT
---

# Context Working Memory Lru Eviction

Mantém um cache em memória dos objetos e variáveis recentemente manipulados pelo agente, descartando os itens menos referenciados perante pressão de memória.

## 1. Gatilhos de Ativação & Recusa
- **Quando Usar:** Loops iterativos de raciocínio de agentes que acumulam centenas de resultados parciais de ferramentas.
- **Quando Recusar:** Armazenamento persistente de estado em banco de dados relacional.

## 2. Contrato de Entrada e Saída (TypeScript / Zod)
```typescript
import { z } from "zod";

export const ContextWorkingMemoryLruEvictionInputSchema = z.object({
  maxItemsCapacity: z.number().int().positive().default(50),
  incomingItem: z.object({
    key: z.string(),
    value: z.any(),
    importanceWeight: z.number().min(0).max(1).default(0.5)
  })
}).strict();

export const ContextWorkingMemoryLruEvictionOutputSchema = z.object({
  isStored: z.boolean(),
  evictedItemKey: z.string().optional(),
  currentOccupancy: z.number().int().nonnegative(),
  cacheHitRatio: z.number().min(0).max(1)
}).strict();

export type TContextWorkingMemoryLruEvictionInput = z.infer<typeof ContextWorkingMemoryLruEvictionInputSchema>;
export type TContextWorkingMemoryLruEvictionOutput = z.infer<typeof ContextWorkingMemoryLruEvictionOutputSchema>;
```

## 3. Procedimento de Execução & Algoritmo
1. Inspeciona a capacidade atual da fila duplamente encadeada de memória de trabalho.
2. Se a chave já existir, atualiza o valor e move o nó para a cabeça da fila (mais recentemente acessado).
3. Se a capacidade estiver esgotada, localiza na cauda o item com menor pontuação de acesso recente ponderada.
4. Remove o item eleito e insere o novo item na cabeça da estrutura.

## 4. Guardrails & Invariantes de Segurança
Itens com peso de importância máximo (1.0) são imunes a despejo e devem ser protegidos em partição fixa.
