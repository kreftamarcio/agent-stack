---
name: rag-agentic-information-need-formulator
description: "Formulação de necessidades de informação orientada a metas gerando consultas a partir de objetivos incompletos."
domain: rag
status: unverified
source_repo: sheenabrantleybfl8f-png/ski@c26ff92058c4914ea9596df541685357a924a98d:.agents/skills/q1-agent-stack/modules/rag-agentic-information-need-formulator/SKILL.md
license: MIT
---

# Rag Agentic Information Need Formulator

Transforma metas vagas de desenvolvimento ('adicione suporte a pagamento X') em um plano estruturado de consultas de busca para documentações e SDKs.

## 1. Gatilhos de Ativação & Recusa
- **Quando Usar:** Início de tarefas autônomas de codificação onde o agente precisa descobrir APIs e requisitos técnicos antes de implementar.
- **Quando Recusar:** Comandos que já especificam a URL exata ou o arquivo local exato a ser manipulado.

## 2. Contrato de Entrada e Saída (TypeScript / Zod)
```typescript
import { z } from "zod";

export const RagAgenticInformationNeedFormulatorInputSchema = z.object({
  highLevelGoal: z.string(),
  currentCodebaseContextSummary: z.string()
}).strict();

export const RagAgenticInformationNeedFormulatorOutputSchema = z.object({
  informationNeeds: z.array(z.string()).min(1),
  targetedQueries: z.array(z.string()).min(1),
  prioritySequence: z.array(z.number().int().positive())
}).strict();

export type TRagAgenticInformationNeedFormulatorInput = z.infer<typeof RagAgenticInformationNeedFormulatorInputSchema>;
export type TRagAgenticInformationNeedFormulatorOutput = z.infer<typeof RagAgenticInformationNeedFormulatorOutputSchema>;
```

## 3. Procedimento de Execução & Algoritmo
1. Decompõe a meta de alto nível em lacunas específicas de conhecimento (SDKs, contratos, erros conhecidos).
2. Formula perguntas técnicas estruturadas para cada lacuna identificada.
3. Ordena as consultas pela criticidade de dependência arquitetural.
4. Executa as buscas necessárias alimentando o agente com contexto sólido antes da geração de código.

## 4. Guardrails & Invariantes de Segurança
Não prosseguir para a fase de escrita de código enquanto lacunas críticas de contrato permanecerem não respondidas.
