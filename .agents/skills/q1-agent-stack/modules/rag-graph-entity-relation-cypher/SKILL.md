---
name: rag-graph-entity-relation-cypher
description: "Extração de grafos de entidades e relações tipadas gerando consultas Cypher determinísticas sobre bancos em grafo (Neo4j, FalkorDB). Usar para conexões multi-hop e relacionamentos estruturados. Não usar para busca em texto livre desestruturado."
domain: rag
status: validated
source_repo: sheenabrantleybfl8f-png/ski@5afd27b437832e23f31f0b0af923ec7b3d7bf214:.agents/skills/q1-agent-stack/modules/rag-graph-entity-relation-cypher/SKILL.md
license: MIT
---

# Graph RAG — Extração de Entidades & Consultas Cypher

Integração de grafos de conhecimento com recuperação relacional multi-hop determinística.

## 1. Gatilhos de Ativação & Recusa
- **Quando Usar:** Perguntas que exigem percorrer 2 ou mais saltos em topologias corporativas (ex: 'Quais repositórios dependem de microsserviços mantidos pelo time X?').
- **Quando Recusar:** Buscas de semelhança temática geral ou quando o grafo de conhecimento não foi previamente instanciado e tipado.

## 2. Contrato de Entrada e Saída
```typescript
import { z } from "zod";

export const GraphQueryInput = z.object({
  naturalQuery: z.string().min(5),
  allowedNodeLabels: z.array(z.string()).min(1),
  maxHops: z.number().int().min(1).max(4).default(2)
}).strict();

export const GraphQueryResult = z.object({
  cypherQuery: z.string(),
  nodes: z.array(z.record(z.any())),
  relationships: z.array(z.record(z.any())),
  executedHops: z.number().int()
}).strict();
```

## 3. Procedimento Executável
1. Identificar as entidades chave presentes na consulta de linguagem natural através de NER (Named Entity Recognition).
2. Validar o esquema tipado de nós e arestas contra a ontologia registrada no grafo.
3. Gerar a query Cypher parametrizada aplicando cláusulas estritas `MATCH`, `WHERE` e `LIMIT` (injeção SQL/Cypher estritamente sanitizada).
4. Executar a consulta no endpoint de read-only do grafo e serializar o subgrafo resultante para o contexto do agente.

## 4. Invariantes & Guardrails
- **maxAttempts:** 3
- **timeoutMs:** 20000
- **evidenceRequired:** true
- **Proteção Read-Only:** Nenhuma cláusula destrutiva (`DELETE`, `MERGE`, `CREATE`, `SET`) é permitida; tentativas de mutação causam rejeição imediata com erro fatal.
