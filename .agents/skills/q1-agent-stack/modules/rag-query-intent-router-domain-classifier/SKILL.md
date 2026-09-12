---
name: rag-query-intent-router-domain-classifier
description: "Classificador de intenção de consulta que seleciona a coleção vetorial especializada e o índice otimizado."
domain: rag
status: unverified
source_repo: kreftamarcio/q1-agent-stack@c26ff92058c4914ea9596df541685357a924a98d:.agents/skills/q1-agent-stack/modules/rag-query-intent-router-domain-classifier/SKILL.md
license: MIT
---

# Rag Query Intent Router Domain Classifier

Classifica a pergunta do usuário em categorias como 'código', 'política de segurança', 'infraestrutura' ou 'geral', roteando para a partição de índice ideal.

## 1. Gatilhos de Ativação & Recusa
- **Quando Usar:** Bases de conhecimento corporativas heterogêneas onde buscar em um índice universal monolítico degrada a precisão.
- **Quando Recusar:** Bases de conhecimento com apenas uma única coleção de documentos sem separação de domínios.

## 2. Contrato de Entrada e Saída (TypeScript / Zod)
```typescript
import { z } from "zod";

export const RagQueryIntentRouterDomainClassifierInputSchema = z.object({
  queryText: z.string(),
  availableDomainCollections: z.array(z.string()).min(2)
}).strict();

export const RagQueryIntentRouterDomainClassifierOutputSchema = z.object({
  selectedDomain: z.string(),
  routingConfidence: z.number().min(0).max(1),
  fallbackCollections: z.array(z.string())
}).strict();

export type TRagQueryIntentRouterDomainClassifierInput = z.infer<typeof RagQueryIntentRouterDomainClassifierInputSchema>;
export type TRagQueryIntentRouterDomainClassifierOutput = z.infer<typeof RagQueryIntentRouterDomainClassifierOutputSchema>;
```

## 3. Procedimento de Execução & Algoritmo
1. Extrai entidades e padrões léxicos da consulta do usuário.
2. Aplica classificador de zero-shot ou embedding centroid dos domínios disponíveis.
3. Determina a coleção vetorial mais aderente e define coleção de fallback secundária.
4. Encaminha a consulta diretamente ao índice vetorial particionado de alta especialidade.

## 4. Guardrails & Invariantes de Segurança
Se a confiança de roteamento for inferior a 0.60, a busca deve consultar todas as coleções em paralelo.
