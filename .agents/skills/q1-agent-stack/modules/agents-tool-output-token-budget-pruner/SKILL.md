---
name: agents-tool-output-token-budget-pruner
description: "Poda adaptativa de saídas volumosas de ferramentas para conformidade com o limite de contexto do modelo."
domain: agents
status: unverified
source_repo: kreftamarcio/q1-agent-stack@6194e521c5cbc26dfbc4534fd4b9df35bb8e1cd3:.agents/skills/q1-agent-stack/modules/agents-tool-output-token-budget-pruner/SKILL.md
license: MIT
---

# Agents Tool Output Token Budget Pruner

Trata respostas gigantescas de APIs, leituras de arquivos ou listagens de diretórios, extraindo seções relevantes e aplicando elipses informativas para evitar estourar a janela de contexto do LLM.

## 1. Gatilhos de Ativação & Recusa
- **Quando Usar:** Leitura de logs extensos, dumps de banco de dados, compilações com milhares de linhas e buscas de texto bruto.
- **Quando Recusar:** Saídas curtas e estruturadas que já se encontram dentro da margem de segurança de tokens.

## 2. Contrato de Entrada e Saída (TypeScript / Zod)
```typescript
import { z } from "zod";

export const AgentsToolOutputTokenBudgetPrunerInputSchema = z.object({
  rawToolOutput: z.string(),
  maxAllowedTokens: z.number().int().positive().default(1500),
  retentionStrategy: z.enum(['HEAD_TAIL', 'ERROR_SNIPPET', 'STRUCTURAL_OUTLINE']).default('HEAD_TAIL')
}).strict();

export const AgentsToolOutputTokenBudgetPrunerOutputSchema = z.object({
  prunedOutput: z.string(),
  originalLengthChars: z.number().int().positive(),
  isTruncated: z.boolean()
}).strict();

export type TAgentsToolOutputTokenBudgetPrunerInput = z.infer<typeof AgentsToolOutputTokenBudgetPrunerInputSchema>;
export type TAgentsToolOutputTokenBudgetPrunerOutput = z.infer<typeof AgentsToolOutputTokenBudgetPrunerOutputSchema>;
```

## 3. Procedimento de Execução & Algoritmo
1. Estima o volume de tokens da saída bruta utilizando contagem proporcional de caracteres.
2. Se o volume exceder o orçamento tolerado, aplica a estratégia de poda selecionada.
3. Na estratégia HEAD_TAIL, preserva as linhas iniciais de contexto e as finais com o resultado ou erro.
4. Insere mensagem explícita informando a quantidade de linhas omitidas e instruções para inspeção pontual.

## 4. Guardrails & Invariantes de Segurança
Nunca truncar silenciosamente sem indicar ao agente que parte da saída foi suprimida por limite de orçamento.
