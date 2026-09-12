---
name: agents-hierarchical-memory-summarization-condenser
description: "Compressão progressiva de memória de longo prazo por resumo hierárquico com retenção de fatos essenciais."
domain: agents
status: unverified
source_repo: kreftamarcio/q1-agent-stack@6194e521c5cbc26dfbc4534fd4b9df35bb8e1cd3:.agents/skills/q1-agent-stack/modules/agents-hierarchical-memory-summarization-condenser/SKILL.md
license: MIT
---

# Agents Hierarchical Memory Summarization Condenser

Processa históricos extensos de interação condensando mensagens antigas em resumos semânticos progressivos, preservando fatos permanentes, preferências de usuário e restrições enquanto descarta detalhes transitórios de depuração.

## 1. Gatilhos de Ativação & Recusa
- **Quando Usar:** Sessões de suporte contínuas, projetos de desenvolvimento de vários dias e agentes de memória persistente.
- **Quando Recusar:** Interações breves de pergunta e resposta onde todo o histórico caiba confortavelmente no contexto inicial.

## 2. Contrato de Entrada e Saída (TypeScript / Zod)
```typescript
import { z } from "zod";

export const AgentsHierarchicalMemorySummarizationCondenserInputSchema = z.object({
  conversationHistory: z.array(z.object({ role: z.string(), content: z.string() })),
  targetTokenBudget: z.number().int().positive().default(2000)
}).strict();

export const AgentsHierarchicalMemorySummarizationCondenserOutputSchema = z.object({
  condensedSummary: z.string(),
  retainedCoreFacts: z.array(z.string()),
  compressionRatioPercent: z.number().positive()
}).strict();

export type TAgentsHierarchicalMemorySummarizationCondenserInput = z.infer<typeof AgentsHierarchicalMemorySummarizationCondenserInputSchema>;
export type TAgentsHierarchicalMemorySummarizationCondenserOutput = z.infer<typeof AgentsHierarchicalMemorySummarizationCondenserOutputSchema>;
```

## 3. Procedimento de Execução & Algoritmo
1. Segmenta o histórico em blocos temporais distinguindo mensagens recentes de mensagens antigas.
2. Extrai fatos fundamentais e decisões arquiteturais definitivas de cada bloco antigo.
3. Sintetiza um parágrafo consolidado integrando os fatos extraídos em narrativa densa e estruturada.
4. Substitui o bloco de mensagens brutas pelo resumo condensado mantendo o contexto dentro do orçamento de tokens.

## 4. Guardrails & Invariantes de Segurança
Preservar estritamente decisões contratuais e diretivas do usuário durante o processo de sumarização.
