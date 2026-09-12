---
name: agents-output-schema-zod-auto-repair
description: "Reparo automático de JSON malformado ou incompleto gerado por modelos aplicando coerção contra schemas Zod."
domain: agents
status: unverified
source_repo: kreftamarcio/q1-agent-stack@6194e521c5cbc26dfbc4534fd4b9df35bb8e1cd3:.agents/skills/q1-agent-stack/modules/agents-output-schema-zod-auto-repair/SKILL.md
license: MIT
---

# Agents Output Schema Zod Auto Repair

Corrige anomalias comuns em saídas de LLMs (como vírgulas extras, chaves não fechadas, strings representando números e campos opcionais ausentes), aplicando heurísticas de reparo antes de submeter a validação ao Zod.

## 1. Gatilhos de Ativação & Recusa
- **Quando Usar:** Recepção de saídas estruturadas de modelos abertos ou com menor alinhamento a chamadas de função.
- **Quando Recusar:** Sistemas onde respostas inválidas devam ser rejeitadas sumariamente sem qualquer tolerância a erros.

## 2. Contrato de Entrada e Saída (TypeScript / Zod)
```typescript
import { z } from "zod";

export const AgentsOutputSchemaZodAutoRepairInputSchema = z.object({
  rawModelOutputString: z.string(),
  targetZodSchemaName: z.string()
}).strict();

export const AgentsOutputSchemaZodAutoRepairOutputSchema = z.object({
  repairedJsonString: z.string(),
  isParseSuccessful: z.boolean(),
  correctionsAppliedCount: z.number().int().nonnegative()
}).strict();

export type TAgentsOutputSchemaZodAutoRepairInput = z.infer<typeof AgentsOutputSchemaZodAutoRepairInputSchema>;
export type TAgentsOutputSchemaZodAutoRepairOutput = z.infer<typeof AgentsOutputSchemaZodAutoRepairOutputSchema>;
```

## 3. Procedimento de Execução & Algoritmo
1. Remove delimitadores de código markdown (crases triplas e identificadores de linguagem).
2. Aplica balanceamento de chaves e colchetes e remove vírgulas pendentes que quebrem o parser JSON.
3. Realiza o parsing seguro do texto higienizado gerando um objeto JavaScript em memória.
4. Submete o objeto ao schema Zod com coerção de tipos primitivos ativada retornando o dado validado.

## 4. Guardrails & Invariantes de Segurança
Não inventar dados obrigatórios faltantes; o reparo automático deve se restringir a ajustes estruturais de sintaxe.
