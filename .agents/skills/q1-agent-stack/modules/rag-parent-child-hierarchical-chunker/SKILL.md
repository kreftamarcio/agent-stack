---
name: rag-parent-child-hierarchical-chunker
description: "Indexação hierárquica dividida em chunks filhos pequenos para busca semântica e chunks pais maiores para contexto gerador."
domain: rag
status: unverified
source_repo: kreftamarcio/q1-agent-stack@c26ff92058c4914ea9596df541685357a924a98d:.agents/skills/q1-agent-stack/modules/rag-parent-child-hierarchical-chunker/SKILL.md
license: MIT
---

# Rag Parent Child Hierarchical Chunker

Permite alta precisão de casamento vetorial em pequenos parágrafos (filhos) injetando a seção completa ou documento abrangente (pai) para enriquecer o contexto.

## 1. Gatilhos de Ativação & Recusa
- **Quando Usar:** Documentos extensos onde parágrafos individuais casam perfeitamente na busca vetorial mas carecem de contexto para raciocínio completo.
- **Quando Recusar:** Mensagens de log curtas ou registros de tabelas que não possuem hierarquia documental.

## 2. Contrato de Entrada e Saída (TypeScript / Zod)
```typescript
import { z } from "zod";

export const RagParentChildHierarchicalChunkerInputSchema = z.object({
  documentText: z.string(),
  parentChunkSizeTokens: z.number().int().positive().default(1024),
  childChunkSizeTokens: z.number().int().positive().default(128)
}).strict();

export const RagParentChildHierarchicalChunkerOutputSchema = z.object({
  parentChunksCount: z.number().int().positive(),
  childChunksCount: z.number().int().positive(),
  parentChildMappings: z.array(z.object({
    childId: z.string(),
    parentId: z.string()
  })),
  indexingHierarchyReady: z.literal(true)
}).strict();

export type TRagParentChildHierarchicalChunkerInput = z.infer<typeof RagParentChildHierarchicalChunkerInputSchema>;
export type TRagParentChildHierarchicalChunkerOutput = z.infer<typeof RagParentChildHierarchicalChunkerOutputSchema>;
```

## 3. Procedimento de Execução & Algoritmo
1. Divide o documento original em blocos maiores de contexto (parent chunks).
2. Subdivide cada parent chunk em múltiplos blocos menores (child chunks).
3. Indexa vetorialmente apenas os child chunks, associando a cada um o ponteiro imutável de seu pai.
4. Na fase de recuperação, ao casar um child chunk, resgata e injeta o parent chunk completo na janela de contexto.

## 4. Guardrails & Invariantes de Segurança
Garantir que os ponteiros entre filhos e pais sejam rigorosamente mantidos sem referências órfãs.
