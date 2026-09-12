---
name: rag-speculative-pre-fetching-anticipatory-cache
description: "Pré-busca especulativa de passagens antecipando os próximos passos do agente com base no grafo de execução."
domain: rag
status: unverified
source_repo: sheenabrantleybfl8f-png/ski@c26ff92058c4914ea9596df541685357a924a98d:.agents/skills/q1-agent-stack/modules/rag-speculative-pre-fetching-anticipatory-cache/SKILL.md
license: MIT
---

# Rag Speculative Pre Fetching Anticipatory Cache

Identifica os nós subsequentes no plano de execução do agente e dispara buscas antecipadas em background, zerando a latência de recuperação dos próximos passos.

## 1. Gatilhos de Ativação & Recusa
- **Quando Usar:** Workflows de agentes de longa duração com etapas previsíveis de compilação, teste e verificação de segurança.
- **Quando Recusar:** Sessões puramente reativas onde o próximo passo do usuário é completamente imprevisível.

## 2. Contrato de Entrada e Saída (TypeScript / Zod)
```typescript
import { z } from "zod";

export const RagSpeculativePreFetchingAnticipatoryCacheInputSchema = z.object({
  currentGraphNodeId: z.string(),
  predictedNextNodeIds: z.array(z.string()).min(1),
  cacheTtlSeconds: z.number().int().positive().default(300)
}).strict();

export const RagSpeculativePreFetchingAnticipatoryCacheOutputSchema = z.object({
  preFetchedNodesCount: z.number().int().positive(),
  anticipatoryHitRate: z.number().min(0).max(1),
  preFetchActive: z.literal(true)
}).strict();

export type TRagSpeculativePreFetchingAnticipatoryCacheInput = z.infer<typeof RagSpeculativePreFetchingAnticipatoryCacheInputSchema>;
export type TRagSpeculativePreFetchingAnticipatoryCacheOutput = z.infer<typeof RagSpeculativePreFetchingAnticipatoryCacheOutputSchema>;
```

## 3. Procedimento de Execução & Algoritmo
1. Examina as arestas de saída do nó atual no grafo de execução do agente.
2. Extrai as necessidades prováveis de documentação dos nós seguintes (ex: regras de teste após codificação).
3. Dispara a recuperação vetorial de forma assíncrona gravando os resultados no cache efêmero local.
4. Quando o próximo nó é ativado, consome os dados diretamente da memória sem espera de rede.

## 4. Guardrails & Invariantes de Segurança
A pré-busca especulativa não deve consumir mais de 20% da cota de rede ou taxa de chamadas do banco vetorial.
