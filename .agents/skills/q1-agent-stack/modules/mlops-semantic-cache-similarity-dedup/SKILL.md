---
name: mlops-semantic-cache-similarity-dedup
description: "Cache semântico de respostas de LLMs com deduplicação por similaridade cosseno de embeddings e expiração dinâmica."
domain: mlops
status: unverified
source_repo: kreftamarcio/q1-agent-stack@1b359a22266ee4cbd73ae6c7d288d726b172d417:.agents/skills/q1-agent-stack/modules/mlops-semantic-cache-similarity-dedup/SKILL.md
license: MIT
---

# Mlops Semantic Cache Similarity Dedup

Compara o embedding da nova consulta com consultas previamente respondidas no cache, retornando o resultado cached se a similaridade superar o corte.

## 1. Gatilhos de Ativação & Recusa
- **Quando Usar:** Redução drástica de custo e latência em perguntas frequentes de helpdesks e assistentes corporativos.
- **Quando Recusar:** Consultas dependentes de tempo real absoluto ou respostas personalizadas para cada usuário.

## 2. Contrato de Entrada e Saída (TypeScript / Zod)
```typescript
import { z } from "zod";

export const MlopsSemanticCacheSimilarityDedupInputSchema = z.object({
  queryText: z.string(),
  similarityThreshold: z.number().min(0.8).max(0.99).default(0.92),
  maxCacheTtlSeconds: z.number().int().positive().default(86400)
}).strict();

export const MlopsSemanticCacheSimilarityDedupOutputSchema = z.object({
  cacheHit: z.boolean(),
  cachedResponse: z.string().nullable(),
  similarityScore: z.number().min(0).max(1),
  savedTokensEstimate: z.number().int().nonnegative()
}).strict();

export type TMlopsSemanticCacheSimilarityDedupInput = z.infer<typeof MlopsSemanticCacheSimilarityDedupInputSchema>;
export type TMlopsSemanticCacheSimilarityDedupOutput = z.infer<typeof MlopsSemanticCacheSimilarityDedupOutputSchema>;
```

## 3. Procedimento de Execução & Algoritmo
1. Gera o embedding vetorial da consulta recebida.
2. Executa busca aproximada no banco vetorial de cache.
3. Se a similaridade do vizinho mais próximo exceder similarityThreshold e o TTL for válido, atesta cacheHit=true.
4. Retorna a resposta em cache economizando invocação do modelo.

## 4. Guardrails & Invariantes de Segurança
Consultas que contêm variáveis dinâmicas ou datas explícitas devem desviar do cache semântico.
