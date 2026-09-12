---
name: rag-cost-benefit-retrieval-gatekeeper
description: "Portão de decisão econômica que prevê se a consulta pode ser respondida diretamente ou se requer busca vetorial."
domain: rag
status: unverified
source_repo: sheenabrantleybfl8f-png/ski@c26ff92058c4914ea9596df541685357a924a98d:.agents/skills/q1-agent-stack/modules/rag-cost-benefit-retrieval-gatekeeper/SKILL.md
license: MIT
---

# Rag Cost Benefit Retrieval Gatekeeper

Classifica a consulta antes de chamar bancos vetoriais caros; se for um cumprimento ou lógica pura (ex: 'quanto é 2+2?'), responde sem gastar operações de busca.

## 1. Gatilhos de Ativação & Recusa
- **Quando Usar:** Gateways de API de alta escala com cobrança por consulta vetorial em nuvem (Pinecone, Qdrant, Weaviate).
- **Quando Recusar:** Sistemas onde todas as perguntas são comprovadamente dependentes de bases de conhecimento privadas.

## 2. Contrato de Entrada e Saída (TypeScript / Zod)
```typescript
import { z } from "zod";

export const RagCostBenefitRetrievalGatekeeperInputSchema = z.object({
  queryText: z.string(),
  retrievalCostUsd: z.number().positive().default(0.002)
}).strict();

export const RagCostBenefitRetrievalGatekeeperOutputSchema = z.object({
  requiresRetrieval: z.boolean(),
  reasoningRationale: z.string(),
  costSavedUsd: z.number().nonnegative(),
  decisionConfidence: z.number().min(0).max(1)
}).strict();

export type TRagCostBenefitRetrievalGatekeeperInput = z.infer<typeof RagCostBenefitRetrievalGatekeeperInputSchema>;
export type TRagCostBenefitRetrievalGatekeeperOutput = z.infer<typeof RagCostBenefitRetrievalGatekeeperOutputSchema>;
```

## 3. Procedimento de Execução & Algoritmo
1. Analisa a intenção e os termos da consulta do usuário.
2. Verifica se a resposta depende de conhecimento específico e privado do repositório ou de bom senso geral.
3. Se for conhecimento geral ou saudação trivial, desativa a busca vetorial (requiresRetrieval = false).
4. Se depender de fatos ou arquivos do projeto, comuta requiresRetrieval = true e autoriza a chamada ao banco.

## 4. Guardrails & Invariantes de Segurança
Em caso de dúvida sobre a especificidade do tema, sempre optar por executar a busca documental para garantir precisão.
