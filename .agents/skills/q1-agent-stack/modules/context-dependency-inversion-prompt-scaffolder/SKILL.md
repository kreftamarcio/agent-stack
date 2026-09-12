---
name: context-dependency-inversion-prompt-scaffolder
description: "Inversão de dependência na estruturação de prompts posicionando instruções críticas no início e fim."
domain: context
status: unverified
source_repo: sheenabrantleybfl8f-png/ski@ce3c5c2a386bafedd05ab1500a5a18ed8aed3a18:.agents/skills/q1-agent-stack/modules/context-dependency-inversion-prompt-scaffolder/SKILL.md
license: MIT
---

# Context Dependency Inversion Prompt Scaffolder

Aproveita os vieses de atenção dos transformadores (primacy effect e recency effect), posicionando contratos rígidos e saídas esperadas nas pontas do contexto.

## 1. Gatilhos de Ativação & Recusa
- **Quando Usar:** Geração de código complexo e tarefas de alta sensibilidade onde o modelo tende a esquecer instruções no meio de contextos longos.
- **Quando Recusar:** Prompts extremamente curtos com menos de 200 tokens onde o posicionamento relativo é desprezível.

## 2. Contrato de Entrada e Saída (TypeScript / Zod)
```typescript
import { z } from "zod";

export const ContextDependencyInversionPromptScaffolderInputSchema = z.object({
  coreInstructions: z.string(),
  backgroundData: z.string(),
  expectedOutputContract: z.string()
}).strict();

export const ContextDependencyInversionPromptScaffolderOutputSchema = z.object({
  scaffoldedPrompt: z.string(),
  primacyTokensCount: z.number().int().positive(),
  recencyTokensCount: z.number().int().positive(),
  isOptimizedForAttention: z.boolean()
}).strict();

export type TContextDependencyInversionPromptScaffolderInput = z.infer<typeof ContextDependencyInversionPromptScaffolderInputSchema>;
export type TContextDependencyInversionPromptScaffolderOutput = z.infer<typeof ContextDependencyInversionPromptScaffolderOutputSchema>;
```

## 3. Procedimento de Execução & Algoritmo
1. Isola as instruções de guardrail mais restritivas e o objetivo central da tarefa.
2. Posiciona as regras fundamentais na introdução do prompt (faixa de primazia).
3. Insere a documentação de apoio e histórico volumoso na região intermediária.
4. Encerra o prompt com a repetição do contrato estrito de saída e o gatilho imediato de resposta (faixa de recência).

## 4. Guardrails & Invariantes de Segurança
A especificação do schema de saída e o formato de dados obrigatório devem residir impreterivelmente na cauda do prompt.
