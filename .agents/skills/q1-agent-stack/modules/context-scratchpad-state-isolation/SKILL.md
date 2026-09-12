---
name: context-scratchpad-state-isolation
description: "Isolamento estrito de memória de trabalho (scratchpad) por subtarefa impedindo contaminação cruzada de hipóteses."
domain: context
status: unverified
source_repo: kreftamarcio/q1-agent-stack@ce3c5c2a386bafedd05ab1500a5a18ed8aed3a18:.agents/skills/q1-agent-stack/modules/context-scratchpad-state-isolation/SKILL.md
license: MIT
---

# Context Scratchpad State Isolation

Cria partições isoladas de rascunho de raciocínio para cada sub-agente, permitindo convergência limpa sem interferência de tentativas abortadas de nós paralelos.

## 1. Gatilhos de Ativação & Recusa
- **Quando Usar:** Execução concorrente de múltiplos agentes em arquitetura Swarm ou DAG com exploração paralela de hipóteses.
- **Quando Recusar:** Tarefas estritamente sequenciais de passo único.

## 2. Contrato de Entrada e Saída (TypeScript / Zod)
```typescript
import { z } from "zod";

export const ContextScratchpadStateIsolationInputSchema = z.object({
  taskId: z.string(),
  subagentId: z.string(),
  scratchpadEntries: z.array(z.string()),
  allowCrossPollination: z.boolean().default(false)
}).strict();

export const ContextScratchpadStateIsolationOutputSchema = z.object({
  isolatedScratchpadId: z.string().uuid(),
  sanitizedSnapshot: z.string(),
  leakagePrevented: z.boolean()
}).strict();

export type TContextScratchpadStateIsolationInput = z.infer<typeof ContextScratchpadStateIsolationInputSchema>;
export type TContextScratchpadStateIsolationOutput = z.infer<typeof ContextScratchpadStateIsolationOutputSchema>;
```

## 3. Procedimento de Execução & Algoritmo
1. Aloca namespace exclusivo de memória vinculado à tupla (taskId, subagentId).
2. Registra hipóteses e cálculos intermediários apenas dentro da partição dedicada.
3. Ao concluir a subtarefa, sintetiza apenas o resultado final aprovado para o barramento comum.
4. Descarta o scratchpad interno evitando vazamento de raciocínios ruidosos para outros agentes.

## 4. Guardrails & Invariantes de Segurança
Nenhum sub-agente pode ler o scratchpad não finalizado de outro agente concorrente sem permissão explícita.
