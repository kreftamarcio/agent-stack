---
name: rag-multi-hop-reasoning-chain-retriever
description: "Recuperação encadeada multi-saltos onde os resultados da primeira busca geram a chave de pesquisa da segunda etapa."
domain: rag
status: unverified
source_repo: kreftamarcio/q1-agent-stack@c26ff92058c4914ea9596df541685357a924a98d:.agents/skills/q1-agent-stack/modules/rag-multi-hop-reasoning-chain-retriever/SKILL.md
license: MIT
---

# Rag Multi Hop Reasoning Chain Retriever

Executa buscas sequenciais em que a resposta parcial do primeiro salto identifica entidades desconhecidas que servem de argumento para a busca seguinte.

## 1. Gatilhos de Ativação & Recusa
- **Quando Usar:** Investigações forenses, resolução de referências indiretas e auditorias de dependências em cadeia.
- **Quando Recusar:** Consultas diretas que podem ser respondidas com uma única passagem documental.

## 2. Contrato de Entrada e Saída (TypeScript / Zod)
```typescript
import { z } from "zod";

export const RagMultiHopReasoningChainRetrieverInputSchema = z.object({
  initialQuery: z.string(),
  maxHopCount: z.number().int().min(2).max(4).default(2)
}).strict();

export const RagMultiHopReasoningChainRetrieverOutputSchema = z.object({
  hopChainsExecutedCount: z.number().int().positive(),
  synthesizedChainContext: z.array(z.string()),
  isChainComplete: z.boolean()
}).strict();

export type TRagMultiHopReasoningChainRetrieverInput = z.infer<typeof RagMultiHopReasoningChainRetrieverInputSchema>;
export type TRagMultiHopReasoningChainRetrieverOutput = z.infer<typeof RagMultiHopReasoningChainRetrieverOutputSchema>;
```

## 3. Procedimento de Execução & Algoritmo
1. Executa a primeira busca documental com a consulta inicial.
2. Extrai da passagem recuperada a entidade intermediária desconhecida (ex: o ID da transação ou nome do autor).
3. Formula nova consulta parametrizada com a entidade descoberta e dispara o segundo salto de busca.
4. Concatena os achados dos saltos sucessivos montando a cadeia de evidências ininterrupta.

## 4. Guardrails & Invariantes de Segurança
Interromper o encadeamento se um salto intermediário retornar vazio ou entrar em ciclo de busca repetida.
