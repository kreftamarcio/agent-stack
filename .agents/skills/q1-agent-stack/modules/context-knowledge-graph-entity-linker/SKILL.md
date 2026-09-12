---
name: context-knowledge-graph-entity-linker
description: "Vinculação e resolução de entidades de contexto estruturado em grafo de conhecimento imutável com preservação de nós causais."
domain: context
status: unverified
source_repo: sheenabrantleybfl8f-png/ski@ce3c5c2a386bafedd05ab1500a5a18ed8aed3a18:.agents/skills/q1-agent-stack/modules/context-knowledge-graph-entity-linker/SKILL.md
license: MIT
---

# Context Knowledge Graph Entity Linker

Mapeia menções a entidades (funções, classes, arquivos, regras de negócio) em nós de um grafo de conhecimento rastreando dependências causais.

## 1. Gatilhos de Ativação & Recusa
- **Quando Usar:** Análise de grandes bases de código, sistemas com regras regulatórias entrelaçadas e resolução de ambiguidades de nomenclatura.
- **Quando Recusar:** Textos narrativos livres sem entidades formais ou relações conceituais estruturadas.

## 2. Contrato de Entrada e Saída (TypeScript / Zod)
```typescript
import { z } from "zod";

export const ContextKnowledgeGraphEntityLinkerInputSchema = z.object({
  unstructuredContext: z.string(),
  entityOntology: z.array(z.string()).min(1),
  maxLinkedEntities: z.number().int().positive().default(20)
}).strict();

export const ContextKnowledgeGraphEntityLinkerOutputSchema = z.object({
  linkedEntities: z.array(z.object({
    entityName: z.string(),
    nodeId: z.string(),
    confidence: z.number().min(0).max(1),
    causalRelations: z.array(z.string())
  })),
  unresolvedMentions: z.array(z.string())

}).strict();

export type TContextKnowledgeGraphEntityLinkerInput = z.infer<typeof ContextKnowledgeGraphEntityLinkerInputSchema>;
export type TContextKnowledgeGraphEntityLinkerOutput = z.infer<typeof ContextKnowledgeGraphEntityLinkerOutputSchema>;
```

## 3. Procedimento de Execução & Algoritmo
1. Executa reconhecimento de entidades nomeadas técnicas (NER) no texto de contexto.
2. Resolve homônimos e sinônimos utilizando o grafo de conhecimento e escopo circundante.
3. Anexa identificadores canônicos e arestas de relacionamento causal a cada entidade vinculada.
4. Retorna a lista de entidades validadas para injeção direcionada no prompt.

## 4. Guardrails & Invariantes de Segurança
Entidades com confiança de resolução abaixo de 0.85 devem ser marcadas como ambíguas e não assumidas como verdadeiras.
