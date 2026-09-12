---
name: rag-metadata-pre-filtering-vector-partitioning
description: "Pré-filtragem de metadados em coleções vetoriais antes do cálculo de similaridade evitando varredura desnecessária."
domain: rag
status: unverified
source_repo: sheenabrantleybfl8f-png/ski@c26ff92058c4914ea9596df541685357a924a98d:.agents/skills/q1-agent-stack/modules/rag-metadata-pre-filtering-vector-partitioning/SKILL.md
license: MIT
---

# Rag Metadata Pre Filtering Vector Partitioning

Aplica restrições booleanas estritas (ex: tenant_id, data_ano >= 2026, status = 'validated') para restringir o espaço vetorial antes do cálculo de distâncias.

## 1. Gatilhos de Ativação & Recusa
- **Quando Usar:** Sistemas multi-tenant de grande porte onde o isolamento de dados e o tempo de resposta são rigorosamente exigidos.
- **Quando Recusar:** Bases públicas universais sem partições ou atributos de metadados associados aos vetores.

## 2. Contrato de Entrada e Saída (TypeScript / Zod)
```typescript
import { z } from "zod";

export const RagMetadataPreFilteringVectorPartitioningInputSchema = z.object({
  filterCriteria: z.record(z.any()),
  queryVector: z.array(z.number()).min(64),
  targetCollection: z.string()
}).strict();

export const RagMetadataPreFilteringVectorPartitioningOutputSchema = z.object({
  isPreFiltered: z.boolean(),
  partitionCandidatesCount: z.number().int().positive(),
  scannedVectorsCount: z.number().int().positive(),
  executionIsolationGuaranteed: z.literal(true)
}).strict();

export type TRagMetadataPreFilteringVectorPartitioningInput = z.infer<typeof RagMetadataPreFilteringVectorPartitioningInputSchema>;
export type TRagMetadataPreFilteringVectorPartitioningOutput = z.infer<typeof RagMetadataPreFilteringVectorPartitioningOutputSchema>;
```

## 3. Procedimento de Execução & Algoritmo
1. Compila os filtros de metadados em uma cláusula booleana de partição no banco vetorial.
2. Restringe os índices de busca exclusivamente aos nós que satisfazem integralmente os filtros.
3. Computa o cálculo de similaridade de cosseno apenas sobre a partição isolada autorizada.
4. Retorna as passagens garantindo isolamento de dados entre diferentes domínios e tenants.

## 4. Guardrails & Invariantes de Segurança
Proibido realizar filtragem de metadados em pós-processamento após recuperar vetores de outros tenants.
