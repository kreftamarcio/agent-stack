---
name: distributed-crdt-observed-remove-set
description: "Conjunto distribuído com adição e remoção convergente livre de conflitos (ORSet CRDT / Observed-Remove Set) usando identificadores únicos de tag."
domain: distributed
status: unverified
source_repo: sheenabrantleybfl8f-png/ski@0496f69a32d5e7500f4ab969569cdf95fbc4e4af:.agents/skills/q1-agent-stack/modules/distributed-crdt-observed-remove-set/SKILL.md
license: MIT
---

# Distributed Crdt Observed Remove Set

Permite adicionar e remover elementos concorrentemente garantindo que adições observadas precedam remoções sem perda de dados.

## 1. Gatilhos de Ativação & Recusa
- **Quando Usar:** Carrinhos de compra distribuídos, tags e listas de controle em sistemas multi-região ativo-ativo.
- **Quando Recusar:** Coleções indexadas por posição sequencial estrita que exigem ordenação absoluta garantida.

## 2. Contrato de Entrada e Saída (TypeScript / Zod)
```typescript
import { z } from "zod";

export const DistributedCrdtObservedRemoveSetInputSchema = z.object({
  operation: z.enum(["ADD", "REMOVE", "MERGE"]),
  element: z.string(),
  tag: z.string().uuid().optional(),
  currentElementsMap: z.record(z.array(z.string().uuid()))
}).strict();

export const DistributedCrdtObservedRemoveSetOutputSchema = z.object({
  activeElements: z.array(z.string()),
  updatedElementsMap: z.record(z.array(z.string().uuid()))
}).strict();

export type TDistributedCrdtObservedRemoveSetInput = z.infer<typeof DistributedCrdtObservedRemoveSetInputSchema>;
export type TDistributedCrdtObservedRemoveSetOutput = z.infer<typeof DistributedCrdtObservedRemoveSetOutputSchema>;
```

## 3. Procedimento de Execução & Algoritmo
1. Ao adicionar: gera um UUID de tag único e insere no mapa elemento -> [tags].
2. Ao remover: consulta todas as tags atualmente associadas ao elemento e registra na tumba de remoção.
3. No merge de réplicas: une os conjuntos de tags de cada elemento e subtrai todas as tags observadas como removidas.
4. Se restar pelo menos uma tag não removida, o elemento permanece presente no conjunto.

## 4. Guardrails & Invariantes de Segurança
Uma remoção só anula as tags que ela observou no momento do disparo (Add-wins semantics).
