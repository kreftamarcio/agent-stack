---
name: agents-multi-turn-clarification-decider
description: "Decisão algorítmica sobre a necessidade de esclarecer ambiguidades versus assumir premissas padrão seguras."
domain: agents
status: unverified
source_repo: kreftamarcio/q1-agent-stack@6194e521c5cbc26dfbc4534fd4b9df35bb8e1cd3:.agents/skills/q1-agent-stack/modules/agents-multi-turn-clarification-decider/SKILL.md
license: MIT
---

# Agents Multi Turn Clarification Decider

Analisa comandos de usuário vagos ou incompletos, ponderando o custo de interromper a sessão com perguntas adicionais contra o risco de executar ações indesejadas, escolhendo de forma autônoma a melhor abordagem.

## 1. Gatilhos de Ativação & Recusa
- **Quando Usar:** Agentes autônomos que recebam comandos em linguagem natural com diferentes graus de especificação.
- **Quando Recusar:** Sistemas de formulários estruturados onde todos os parâmetros sejam obrigatoriamente preenchidos.

## 2. Contrato de Entrada e Saída (TypeScript / Zod)
```typescript
import { z } from "zod";

export const AgentsMultiTurnClarificationDeciderInputSchema = z.object({
  userPromptText: z.string(),
  missingParametersList: z.array(z.string()),
  isDestructiveAction: z.boolean()
}).strict();

export const AgentsMultiTurnClarificationDeciderOutputSchema = z.object({
  actionDecision: z.enum(['PROCEED_WITH_DEFAULTS', 'REQUEST_CLARIFICATION']),
  rationale: z.string(),
  clarificationQuestion: z.string().optional()
}).strict();

export type TAgentsMultiTurnClarificationDeciderInput = z.infer<typeof AgentsMultiTurnClarificationDeciderInputSchema>;
export type TAgentsMultiTurnClarificationDeciderOutput = z.infer<typeof AgentsMultiTurnClarificationDeciderOutputSchema>;
```

## 3. Procedimento de Execução & Algoritmo
1. Avalia o nível de ambiguidade do pedido e mapeia os parâmetros essenciais que não foram fornecidos.
2. Inspeciona se a ação a ser executada tem caráter irreversível ou envolve riscos de integridade.
3. Se a ação for destrutiva e faltarem dados, formula uma pergunta objetiva e clara solicitando esclarecimento.
4. Se a ação for segura e reversível, adota premissas padrão documentadas e prossegue sem interromper.

## 4. Guardrails & Invariantes de Segurança
Nunca assumir premissas automáticas para caminhos que envolvam descarte definitivo de dados ou custos financeiros.
