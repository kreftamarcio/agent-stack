---
name: graph-rag-knowledge-mesh
description: Arquitetura de RAG estruturado em grafos, busca híbrida (Dense + Sparse + BM25), reranking cross-encoder, chunking adaptativo e detecção rigorosa de alucinações.
category: "AI Agents & LLM Engineering"
---

# Q1 Skill: Graph RAG & Knowledge Mesh

## 1. Visão Geral
Elimina a superficialidade e imprecisão de RAGs puramente vetoriais através da combinação de grafos de entidades e relacionamentos estruturados com busca densa e esparsa de alta precisão.

## 2. Invariantes de Recuperação e Grounding
1. **Raciocínio Baseado em Grafos (Graph-Enhanced Reasoning):**
   - Construção de ontologias e extração de subgrafos contextuais para enriquecer o prompt com relacionamentos de ordem superior.
2. **Busca Híbrida & Reciprocal Rank Fusion (RRF):**
   - Unificação de embeddings vetoriais densos, representações esparsas e match léxico BM25 com pesos adaptativos.
3. **Cross-Encoder Reranking:**
   - Reordenação dos top-K candidatos através de modelos cross-encoder para maximizar a densidade de relevância antes do LLM.
4. **Verificação de Factual Grounding (Anti-Alucinação):**
   - Extração de afirmações atômicas e validação formal de entailment contra os nós e chunks recuperados.

## 3. Schema de Avaliação RAG (Zod)
```typescript
import { z } from "zod";

export const RetrievalResultSchema = z.object({
  query: z.string().min(1),
  documents: z.array(z.object({
    id: z.string(),
    content: z.string(),
    denseScore: z.number(),
    sparseScore: z.number(),
    graphContext: z.array(z.string()).optional(),
    rrfRank: z.number().int().positive(),
  })),
  groundingScore: z.number().min(0).max(1),
  hallucinationDetected: z.boolean(),
});
```

## 4. Pacotes Monorepo Conectados
- [`@q1digital/graph-rag`](packages/rag/graph-rag)
- [`@q1digital/hybrid-search`](packages/rag/hybrid-search)
- [`@q1digital/hallucination-detector`](packages/rag/hallucination-detector)
- [`@q1digital/reranker-server`](packages/rag/reranker-server)
- [`@q1digital/chunk-optimizer`](packages/rag/chunk-optimizer)
- [`@q1digital/knowledge-graph-builder`](packages/rag/knowledge-graph-builder)



## Validação da skill
1. Busca híbrida combinando dense embeddings e BM25 sparse recupera nós relevantes.
2. Reranking por cross-encoder ordena nós por relevância semântica estrita.
3. Filtro de alucinação expurga triplas do grafo não ancoradas em evidências factuais.


## Quando usar (Triggers de Ativação)
- Ative esta skill quando a tarefa envolver orquestração, auditoria ou governança de graph-rag-knowledge-mesh.
- Utilize em fluxos de execução autônoma onde garantias determinísticas e fail-closed forem obrigatórias.
