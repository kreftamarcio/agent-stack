---
name: context-metadata-enrichment-indexer
description: "Enriquecimento de chunks de contexto com metadados de procedência, autor, timestamp e hash imutável."
domain: context
status: unverified
source_repo: kreftamarcio/q1-agent-stack@ce3c5c2a386bafedd05ab1500a5a18ed8aed3a18:.agents/skills/q1-agent-stack/modules/context-metadata-enrichment-indexer/SKILL.md
license: MIT
---

# Context Metadata Enrichment Indexer

Adiciona cabeçalhos padronizados de rastreabilidade a cada trecho de texto ou código recuperado antes de injetá-lo na janela de contexto do LLM.

## 1. Gatilhos de Ativação & Recusa
- **Quando Usar:** Pipelines de recuperação de documentação técnica interna onde a fonte e data de atualização afetam a relevância.
- **Quando Recusar:** Prompts descartáveis de única linha sem exigência de procedência.

## 2. Contrato de Entrada e Saída (TypeScript / Zod)
```typescript
import { z } from "zod";

export const ContextMetadataEnrichmentIndexerInputSchema = z.object({
  rawChunkText: z.string(),
  sourceRepoOrUrl: z.string(),
  commitShaOrVersion: z.string(),
  lastUpdatedIso: z.string().datetime()
}).strict();

export const ContextMetadataEnrichmentIndexerOutputSchema = z.object({
  enrichedChunkText: z.string(),
  chunkSha256: z.string().regex(/^[0-9a-f]{64}$/),
  metadataHeader: z.record(z.string())
}).strict();

export type TContextMetadataEnrichmentIndexerInput = z.infer<typeof ContextMetadataEnrichmentIndexerInputSchema>;
export type TContextMetadataEnrichmentIndexerOutput = z.infer<typeof ContextMetadataEnrichmentIndexerOutputSchema>;
```

## 3. Procedimento de Execução & Algoritmo
1. Normaliza o texto do chunk e calcula seu hash SHA-256 imutável.
2. Constrói um cabeçalho estruturado contendo a URL de origem, o commit de procedência e a data de atualização.
3. Anexa o cabeçalho no topo do bloco textual delimitado.
4. Permite que o modelo cite a origem exata do conhecimento durante a elaboração de respostas técnicas.

## 4. Guardrails & Invariantes de Segurança
Nunca omitir o hash de integridade ou o identificador de commit de procedência no cabeçalho do bloco.
