---
name: rag-self-rag-reflection-tokens
description: "Arquitetura Self-RAG incorporando tokens de reflexão determinísticos (Retrieve, Is-Rel, Is-Sup, Is-Use) para autorregulação e filtragem de ruído. Usar em tarefas de alta fidelidade onde a IA precisa decidir quando recuperar ou abster. Não usar quando respostas fixas são necessárias."
domain: rag
status: validated
source_repo: sheenabrantleybfl8f-png/ski@5afd27b437832e23f31f0b0af923ec7b3d7bf214:.agents/skills/q1-agent-stack/modules/rag-self-rag-reflection-tokens/SKILL.md
license: MIT
---

# Self-RAG — Tokens de Reflexão e Autorregulação

Controle dinâmico de recuperação e validação de suporte através de marcadores de reflexão determinísticos.

## 1. Gatilhos de Ativação & Recusa
- **Quando Usar:** Workflows analíticos complexos em que a necessidade de recuperar fontes externas varia a cada parágrafo e o modelo precisa validar se a evidência apoia a resposta.
- **Quando Recusar:** Pipelines simples de busca e síntese direta onde a sobrecarga de geração e validação de tokens intermediários de reflexão impacta SLA crítico.

## 2. Contrato de Entrada e Saída
```typescript
import { z } from "zod";

export const SelfRagInput = z.object({
  userPrompt: z.string().min(5),
  contextDocuments: z.array(z.string()),
  thresholdScore: z.number().min(0).max(1).default(0.75)
}).strict();

export const SelfRagOutput = z.object({
  decisionRetrieve: z.boolean(),
  isRelevant: z.boolean(),
  isSupported: z.boolean(),
  isUsefulScore: z.number().min(0).max(1),
  finalAnswer: z.string()
}).strict();
```

## 3. Procedimento Executável
1. Avaliar o prompt contra o discriminador `[Retrieve]`: se o conhecimento interno for suficiente com alta certeza, responder diretamente sem chamada externa.
2. Se `[Retrieve] = true`, recuperar candidatos e avaliar cada um com a tag `[Is-Rel]`: filtrar candidatos irrelevantes antes do contexto.
3. Para cada sentença gerada a partir dos documentos filtrados, avaliar `[Is-Sup]`: se o claim não for suportado pela evidência, podar ou reescrever.
4. Avaliar a utilidade global com `[Is-Use]`: retornar a resposta validada apenas se o score for superior ao limiar configurado.

## 4. Invariantes & Guardrails
- **maxAttempts:** 3
- **timeoutMs:** 45000
- **evidenceRequired:** true
- **Abstenção Fail-Closed:** Se `isSupported = false` após 3 tentativas de reescrita, o nó deve declarar explicitamente ausência de evidência em vez de alucinar.
