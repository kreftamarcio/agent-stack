---
name: rag-graph-rag-knowledge-graph-traversal
description: "Recuperação aumentada por grafo de conhecimento (GraphRAG) navegando nós conceituais e sinopses de comunidades."
domain: rag
status: unverified
source_repo: kreftamarcio/q1-agent-stack@c26ff92058c4914ea9596df541685357a924a98d:.agents/skills/q1-agent-stack/modules/rag-graph-rag-knowledge-graph-traversal/SKILL.md
license: MIT
---

# Rag Graph Rag Knowledge Graph Traversal

Recupera não apenas trechos textuais isolados, mas também subgrafos de entidades, propriedades e sumarizações hierárquicas de comunidades temáticas.

## 1. Gatilhos de Ativação & Recusa
- **Quando Usar:** Perguntas complexas sobre o sistema como um todo ('qual o impacto da migração de X em toda a arquitetura?').
- **Quando Recusar:** Buscas pontuais por fatos isolados (ex: 'qual a porta padrão do redis?').

## 2. Contrato de Entrada e Saída (TypeScript / Zod)
```typescript
import { z } from "zod";

export const RagGraphRagKnowledgeGraphTraversalInputSchema = z.object({
  focalEntityNames: z.array(z.string()).min(1),
  maxTraversalDepth: z.number().int().min(1).max(4).default(2),
  includeCommunitySummaries: z.boolean().default(true)
}).strict();

export const RagGraphRagKnowledgeGraphTraversalOutputSchema = z.object({
  subgraphNodes: z.array(z.record(z.any())),
  subgraphEdges: z.array(z.record(z.any())),
  synthesizedCommunityReports: z.array(z.string()),
  graphTraversalCompleted: z.literal(true)
}).strict();

export type TRagGraphRagKnowledgeGraphTraversalInput = z.infer<typeof RagGraphRagKnowledgeGraphTraversalInputSchema>;
export type TRagGraphRagKnowledgeGraphTraversalOutput = z.infer<typeof RagGraphRagKnowledgeGraphTraversalOutputSchema>;
```

## 3. Procedimento de Execução & Algoritmo
1. Localiza os nós de partida no grafo de conhecimento correspondentes às entidades da consulta.
2. Executa busca em largura (BFS) navegando pelas arestas de relacionamentos semânticos e causais.
3. Recupera os relatórios de síntese de comunidade correspondentes aos clusters visitados.
4. Serializa o subgrafo e as sinopses em formato tabular e textual para consumo pelo LLM.

## 4. Guardrails & Invariantes de Segurança
Limitar o número máximo de nós recuperados para evitar explosão combinatória de entidades no contexto.
