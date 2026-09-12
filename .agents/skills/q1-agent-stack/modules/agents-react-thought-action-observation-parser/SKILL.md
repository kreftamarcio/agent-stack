---
name: agents-react-thought-action-observation-parser
description: "Parsing estrito de ciclos ReAct garantindo separação hermética entre raciocínio interno e ações externas."
domain: agents
status: unverified
source_repo: kreftamarcio/q1-agent-stack@6194e521c5cbc26dfbc4534fd4b9df35bb8e1cd3:.agents/skills/q1-agent-stack/modules/agents-react-thought-action-observation-parser/SKILL.md
license: MIT
---

# Agents React Thought Action Observation Parser

Valida e extrai os blocos estruturados de Pensamento (Thought), Ação (Action) e Observação (Observation) gerados pelo modelo, impedindo que reflexões internas vazem como chamadas de API ou que ações malformatadas sejam executadas.

## 1. Gatilhos de Ativação & Recusa
- **Quando Usar:** Agentes baseados no paradigma ReAct que utilizam modelos de linguagem sem suporte nativo a tool calling via API.
- **Quando Recusar:** APIs modernas que oferecem separação nativa e tipada de chamadas de função no próprio protocolo.

## 2. Contrato de Entrada e Saída (TypeScript / Zod)
```typescript
import { z } from "zod";

export const AgentsReactThoughtActionObservationParserInputSchema = z.object({
  modelGeneratedText: z.string(),
  strictActionPrefix: z.string().default('Action:'),
  strictThoughtPrefix: z.string().default('Thought:')
}).strict();

export const AgentsReactThoughtActionObservationParserOutputSchema = z.object({
  hasValidThought: z.boolean(),
  extractedActionName: z.string().optional(),
  extractedActionArgsJson: z.record(z.unknown()).optional(),
  isParseSuccessful: z.boolean()
}).strict();

export type TAgentsReactThoughtActionObservationParserInput = z.infer<typeof AgentsReactThoughtActionObservationParserInputSchema>;
export type TAgentsReactThoughtActionObservationParserOutput = z.infer<typeof AgentsReactThoughtActionObservationParserOutputSchema>;
```

## 3. Procedimento de Execução & Algoritmo
1. Varre o texto em busca dos delimitadores canônicos de início de pensamento e comando de ação.
2. Isola o conteúdo reflexivo garantindo que não contenha comandos executáveis disfarçados.
3. Realiza o parsing rigoroso do payload JSON da ação contra o schema esperado.
4. Devolve os argumentos tipados para o executor de ferramentas ou aciona correção caso a sintaxe falhe.

## 4. Guardrails & Invariantes de Segurança
Rejeitar a ação caso o modelo tente inventar observações sem aguardar a resposta real do ambiente.
