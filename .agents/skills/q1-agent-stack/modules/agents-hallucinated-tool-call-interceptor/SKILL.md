---
name: agents-hallucinated-tool-call-interceptor
description: "Interceptação e descarte de chamadas a ferramentas inexistentes ou com parâmetros fora do contrato Zod."
domain: agents
status: unverified
source_repo: kreftamarcio/q1-agent-stack@6194e521c5cbc26dfbc4534fd4b9df35bb8e1cd3:.agents/skills/q1-agent-stack/modules/agents-hallucinated-tool-call-interceptor/SKILL.md
license: MIT
---

# Agents Hallucinated Tool Call Interceptor

Verifica se a ferramenta solicitada pelo agente consta no catálogo de ferramentas registradas e se os argumentos fornecidos são válidos, devolvendo um erro amigável de redirecionamento sem quebrar o laço de execução.

## 1. Gatilhos de Ativação & Recusa
- **Quando Usar:** Qualquer agente com capacidade de invocar ferramentas externas via modelos de linguagem generativos.
- **Quando Recusar:** Sistemas com despachantes de função estáticos onde a validação seja feita na camada de compilação.

## 2. Contrato de Entrada e Saída (TypeScript / Zod)
```typescript
import { z } from "zod";

export const AgentsHallucinatedToolCallInterceptorInputSchema = z.object({
  requestedToolName: z.string(),
  invokedArguments: z.record(z.unknown()),
  availableToolRegistry: z.array(z.string())
}).strict();

export const AgentsHallucinatedToolCallInterceptorOutputSchema = z.object({
  isToolValid: z.boolean(),
  correctedToolSuggestion: z.string().optional(),
  validationErrorMessage: z.string().optional()
}).strict();

export type TAgentsHallucinatedToolCallInterceptorInput = z.infer<typeof AgentsHallucinatedToolCallInterceptorInputSchema>;
export type TAgentsHallucinatedToolCallInterceptorOutput = z.infer<typeof AgentsHallucinatedToolCallInterceptorOutputSchema>;
```

## 3. Procedimento de Execução & Algoritmo
1. Inspeciona o nome da ferramenta invocada verificando sua presença no catálogo de ferramentas disponíveis.
2. Se o nome não existir, calcula a distância de Levenshtein sugerindo a ferramenta correta mais próxima.
3. Se a ferramenta existir, valida os argumentos contra o schema Zod oficial da função correspondente.
4. Devolve o feedback de erro estruturado ao modelo para que ele reajuste a chamada na próxima tentativa.

## 4. Guardrails & Invariantes de Segurança
Fornecer mensagens de erro pedagógicas que listem claramente as ferramentas válidas e a sintaxe exigida.
