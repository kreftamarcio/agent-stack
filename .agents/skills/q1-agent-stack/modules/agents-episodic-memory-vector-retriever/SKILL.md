---
name: agents-episodic-memory-vector-retriever
description: "Recuperação semântica de episódios passados relevantes para o problema atual via busca vetorial aproximada."
domain: agents
status: unverified
source_repo: kreftamarcio/q1-agent-stack@6194e521c5cbc26dfbc4534fd4b9df35bb8e1cd3:.agents/skills/q1-agent-stack/modules/agents-episodic-memory-vector-retriever/SKILL.md
license: MIT
---

# Agents Episodic Memory Vector Retriever

Armazena e indexa sessões anteriores resolvidas com sucesso, recuperando trajetórias semelhantes para orientar o agente na resolução de desafios atuais sem necessidade de reaprender procedimentos conhecidos.

## 1. Gatilhos de Ativação & Recusa
- **Quando Usar:** Sistemas de resolução de chamados técnicos, geração de patches recorrentes e suporte operacional.
- **Quando Recusar:** Tarefas que envolvam problemas totalmente inéditos sem precedentes na base histórica.

## 2. Contrato de Entrada e Saída (TypeScript / Zod)
```typescript
import { z } from "zod";

export const AgentsEpisodicMemoryVectorRetrieverInputSchema = z.object({
  currentProblemQuery: z.string(),
  topKResultsLimit: z.number().int().positive().default(3),
  minimumSimilarityCutoff: z.number().min(0).max(1).default(0.75)
}).strict();

export const AgentsEpisodicMemoryVectorRetrieverOutputSchema = z.object({
  retrievedEpisodesCount: z.number().int().nonnegative(),
  relevantEpisodes: z.array(z.object({ episodeId: z.string(), summary: z.string(), similarityScore: z.number() }))
}).strict();

export type TAgentsEpisodicMemoryVectorRetrieverInput = z.infer<typeof AgentsEpisodicMemoryVectorRetrieverInputSchema>;
export type TAgentsEpisodicMemoryVectorRetrieverOutput = z.infer<typeof AgentsEpisodicMemoryVectorRetrieverOutputSchema>;
```

## 3. Procedimento de Execução & Algoritmo
1. Gera a assinatura vetorial densa do problema ou da mensagem de erro relatada pelo usuário.
2. Consulta o banco vetorial de episódios aplicando busca aproximada por vizinhos mais próximos (k-NN).
3. Filtra os resultados descartando trajetórias com escore inferior à margem de relevância estipulada.
4. Formata os episódios recuperados como exemplos do tipo few-shot para guiar o agente na solução.

## 4. Guardrails & Invariantes de Segurança
Higienizar nomes de clientes e dados confidenciais nos episódios históricos antes de sua injeção no prompt.
