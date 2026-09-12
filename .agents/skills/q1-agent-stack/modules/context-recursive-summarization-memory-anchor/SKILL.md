---
name: context-recursive-summarization-memory-anchor
description: "Ancoragem de memória via sumarização recursiva com retenção de decisões arquiteturais e invariantes chave."
domain: context
status: unverified
source_repo: kreftamarcio/q1-agent-stack@ce3c5c2a386bafedd05ab1500a5a18ed8aed3a18:.agents/skills/q1-agent-stack/modules/context-recursive-summarization-memory-anchor/SKILL.md
license: MIT
---

# Context Recursive Summarization Memory Anchor

Executa sumarização em árvore quando a memória excede limites seguros, gerando sumários de sumários com âncoras explícitas de decisões imutáveis.

## 1. Gatilhos de Ativação & Recusa
- **Quando Usar:** Projetos de refatoração extensos, sessões de depuração com dezenas de iterações e pipelines de auditoria profunda.
- **Quando Recusar:** Tarefas de busca pontual onde trechos textuais exatos de documentação não admitem sumarização.

## 2. Contrato de Entrada e Saída (TypeScript / Zod)
```typescript
import { z } from "zod";

export const ContextRecursiveSummarizationMemoryAnchorInputSchema = z.object({
  memoryChunks: z.array(z.string()).min(2),
  targetSummaryTokenLength: z.number().int().positive().default(500),
  mandatoryAnchorTags: z.array(z.string()).default(["DECISION", "CONSTRAINT", "GOAL"])
}).strict();

export const ContextRecursiveSummarizationMemoryAnchorOutputSchema = z.object({
  anchoredSummary: z.string(),
  compressionRatio: z.number().positive(),
  anchorsPreservedCount: z.number().int().nonnegative(),
  isMemoryCoherent: z.boolean()
}).strict();

export type TContextRecursiveSummarizationMemoryAnchorInput = z.infer<typeof ContextRecursiveSummarizationMemoryAnchorInputSchema>;
export type TContextRecursiveSummarizationMemoryAnchorOutput = z.infer<typeof ContextRecursiveSummarizationMemoryAnchorOutputSchema>;
```

## 3. Procedimento de Execução & Algoritmo
1. Extrai sentenças associadas a tags de âncora prioritárias em cada bloco de memória.
2. Sumariza pares adjacentes de blocos preservando os fragmentos ancorados intactos.
3. Repete o processo recursivamente até atingir o comprimento alvo em tokens.
4. Verifica que nenhuma decisão arquitetural foi omitida ou descaracterizada no sumário final.

## 4. Guardrails & Invariantes de Segurança
Proibido omitir restrições de segurança ou definições de contrato Zod na síntese do sumário recursivo.
