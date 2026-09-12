---
name: context-kv-cache-prefix-sharing-optimizer
description: "Alinhamento e compartilhamento determinístico de prefixos de contexto de prompt para maximizar hit rate de KV-cache."
domain: context
status: unverified
source_repo: kreftamarcio/q1-agent-stack@ce3c5c2a386bafedd05ab1500a5a18ed8aed3a18:.agents/skills/q1-agent-stack/modules/context-kv-cache-prefix-sharing-optimizer/SKILL.md
license: MIT
---

# Context Kv Cache Prefix Sharing Optimizer

Estrutura e ordena blocos estáticos do system prompt (regras, schemas, ferramentas) de modo determinístico para permitir reutilização de KV-cache na GPU.

## 1. Gatilhos de Ativação & Recusa
- **Quando Usar:** Engines de inferência de alta vazão (vLLM, SGLang, Claude Prompt Caching) com múltiplos agentes executando sob o mesmo sistema base.
- **Quando Recusar:** Sistemas de baixa escala com um único usuário sem repetição de prefixos.

## 2. Contrato de Entrada e Saída (TypeScript / Zod)
```typescript
import { z } from "zod";

export const ContextKvCachePrefixSharingOptimizerInputSchema = z.object({
  staticSystemPrompt: z.string(),
  toolDefinitions: z.array(z.record(z.any())),
  dynamicUserPrompt: z.string()
}).strict();

export const ContextKvCachePrefixSharingOptimizerOutputSchema = z.object({
  optimizedPromptSequence: z.string(),
  cacheablePrefixTokens: z.number().int().positive(),
  expectedCacheHitRate: z.number().min(0).max(1)
}).strict();

export type TContextKvCachePrefixSharingOptimizerInput = z.infer<typeof ContextKvCachePrefixSharingOptimizerInputSchema>;
export type TContextKvCachePrefixSharingOptimizerOutput = z.infer<typeof ContextKvCachePrefixSharingOptimizerOutputSchema>;
```

## 3. Procedimento de Execução & Algoritmo
1. Ordena os blocos de definição de ferramentas e regras imutáveis de forma lexicográfica e determinística.
2. Posiciona todo o conteúdo estático no início do prompt formando um prefixo invariante longo.
3. Anexa o contexto dinâmico específico do turno estritamente após o ponto de corte do cache.
4. Verifica que nenhum timestamp variável ou UUID seja injetado antes da âncora de cache.

## 4. Guardrails & Invariantes de Segurança
Proibido injetar variáveis dinâmicas no prefixo estático, sob pena de invalidar o cache de todos os nós adjacentes.
