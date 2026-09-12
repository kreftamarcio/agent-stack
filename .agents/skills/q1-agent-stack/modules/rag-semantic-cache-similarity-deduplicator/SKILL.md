---
name: rag-semantic-cache-similarity-deduplicator
description: "Cache semântico de respostas em camada de fronteira respondendo consultas equivalentes sem onerar banco vetorial."
domain: rag
status: unverified
source_repo: sheenabrantleybfl8f-png/ski@c26ff92058c4914ea9596df541685357a924a98d:.agents/skills/q1-agent-stack/modules/rag-semantic-cache-similarity-deduplicator/SKILL.md
license: MIT
---

# Rag Semantic Cache Similarity Deduplicator

Armazena perguntas anteriores e suas respectivas respostas sintetizadas em um índice vetorial ultrarrápido em memória, respondendo em <10ms consultas semanticamente iguais.

## 1. Gatilhos de Ativação & Recusa
- **Quando Usar:** APIs públicas com milhões de usuários fazendo perguntas frequentes (FAQs) com ligeiras variações de redação.
- **Quando Recusar:** Consultas com dados de sessão personalizados e mutáveis em tempo real por usuário.

## 2. Contrato de Entrada e Saída (TypeScript / Zod)
```typescript
import { z } from "zod";

export const RagSemanticCacheSimilarityDeduplicatorInputSchema = z.object({
  incomingQuery: z.string(),
  semanticSimilarityThreshold: z.number().min(0.85).max(0.99).default(0.93),
  cacheTtlSeconds: z.number().int().positive().default(3600)
}).strict();

export const RagSemanticCacheSimilarityDeduplicatorOutputSchema = z.object({
  isCacheHit: z.boolean(),
  cachedResponseText: z.string().optional(),
  similarityScore: z.number().min(0).max(1),
  cacheEntryId: z.string().optional()
}).strict();

export type TRagSemanticCacheSimilarityDeduplicatorInput = z.infer<typeof RagSemanticCacheSimilarityDeduplicatorInputSchema>;
export type TRagSemanticCacheSimilarityDeduplicatorOutput = z.infer<typeof RagSemanticCacheSimilarityDeduplicatorOutputSchema>;
```

## 3. Procedimento de Execução & Algoritmo
1. Gera o embedding da consulta recebida e efetua busca no cache semântico em memória.
2. Localiza a entrada de cache com maior similaridade de cosseno.
3. Se a similaridade for superior ao threshold, atesta cache hit e retorna a resposta pronta imediatamente.
4. Caso contrário, direciona para a esteira RAG completa e armazena o novo par (pergunta, resposta) para futuras requisições.

## 4. Guardrails & Invariantes de Segurança
Consultas marcadas com cabeçalho 'Cache-Control: no-cache' devem ignorar o cache semântico obrigatoriamente.
