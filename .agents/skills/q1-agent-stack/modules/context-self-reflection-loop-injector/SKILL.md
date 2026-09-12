---
name: context-self-reflection-loop-injector
description: "Injeção de passos de auto-reflexão no contexto para correção iterativa de código antes da entrega."
domain: context
status: unverified
source_repo: sheenabrantleybfl8f-png/ski@ce3c5c2a386bafedd05ab1500a5a18ed8aed3a18:.agents/skills/q1-agent-stack/modules/context-self-reflection-loop-injector/SKILL.md
license: MIT
---

# Context Self Reflection Loop Injector

Insere turnos de crítica reflexiva (Reflexion) onde o modelo analisa seus próprios erros de sintaxe e testes falhados, propondo correções antes da submissão.

## 1. Gatilhos de Ativação & Recusa
- **Quando Usar:** Resolução de problemas algorítmicos complexos, depuração guiada por testes TDD e esteiras de refatoração.
- **Quando Recusar:** Tarefas simples e determinísticas de busca e leitura onde não há síntese de código.

## 2. Contrato de Entrada e Saída (TypeScript / Zod)
```typescript
import { z } from "zod";

export const ContextSelfReflectionLoopInjectorInputSchema = z.object({
  failedAttemptArtifact: z.string(),
  testFailureLogs: z.string(),
  maxReflectionIterations: z.number().int().min(1).max(5).default(3)
}).strict();

export const ContextSelfReflectionLoopInjectorOutputSchema = z.object({
  reflectionSummary: z.string(),
  hypothesizedRootCause: z.string(),
  correctiveActionPlan: z.array(z.string()),
  reflectionReadyForRetry: z.boolean()
}).strict();

export type TContextSelfReflectionLoopInjectorInput = z.infer<typeof ContextSelfReflectionLoopInjectorInputSchema>;
export type TContextSelfReflectionLoopInjectorOutput = z.infer<typeof ContextSelfReflectionLoopInjectorOutputSchema>;
```

## 3. Procedimento de Execução & Algoritmo
1. Captura o log de erro do teste automatizado falhado e o código-fonte correspondente.
2. Injeta prompt de auto-avaliação crítica instruindo o modelo a explicar a causa fundamental do erro.
3. Formula um plano de ação corretivo passo a passo eliminando a hipótese incorreta.
4. Disponibiliza a reflexão no contexto do próximo turno para orientar a geração do patch correto.

## 4. Guardrails & Invariantes de Segurança
Se o loop de reflexão repetir a mesma correção falhada por 3 vezes consecutivas, aciona escalonamento para o depurador.
