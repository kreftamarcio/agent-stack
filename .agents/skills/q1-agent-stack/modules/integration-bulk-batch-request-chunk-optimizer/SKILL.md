---
name: integration-bulk-batch-request-chunk-optimizer
description: "Fragmentação otimizada de grandes lotes de operações em fatias compatíveis com limites de API externa."
domain: integration
status: unverified
source_repo: kreftamarcio/q1-agent-stack@d2a5c2ad5635787568f419a5eac0d6ddc1995f2b:.agents/skills/q1-agent-stack/modules/integration-bulk-batch-request-chunk-optimizer/SKILL.md
license: MIT
---

# Integration Bulk Batch Request Chunk Optimizer

Divide conjuntos massivos de registros em lotes menores dimensionados conforme o teto de operações por requisição do provedor remoto, coordenando a execução paralela com controle de taxa de transferência.

## 1. Gatilhos de Ativação & Recusa
- **Quando Usar:** Sincronização de catálogo, atualização em massa de registros em CRMs e inserções em lote em bancos de dados.
- **Quando Recusar:** Operações que exijam atomicidade estrita onde todas as mutações devam falhar ou ser confirmadas juntas.

## 2. Contrato de Entrada e Saída (TypeScript / Zod)
```typescript
import { z } from "zod";

export const IntegrationBulkBatchRequestChunkOptimizerInputSchema = z.object({
  allItems: z.array(z.unknown()),
  maxChunkSize: z.number().int().positive().default(100),
  maxConcurrentRequests: z.number().int().positive().default(5)
}).strict();

export const IntegrationBulkBatchRequestChunkOptimizerOutputSchema = z.object({
  chunksCreatedCount: z.number().int().positive(),
  totalBatchesProcessed: z.number().int().nonnegative(),
  failedItemsCount: z.number().int().nonnegative()
}).strict();

export type TIntegrationBulkBatchRequestChunkOptimizerInput = z.infer<typeof IntegrationBulkBatchRequestChunkOptimizerInputSchema>;
export type TIntegrationBulkBatchRequestChunkOptimizerOutput = z.infer<typeof IntegrationBulkBatchRequestChunkOptimizerOutputSchema>;
```

## 3. Procedimento de Execução & Algoritmo
1. Divide o vetor original de itens em fatias homogêneas não superiores ao tamanho máximo de lote permitido.
2. Encapsula cada fatia em uma requisição independente estruturada conforme a API de destino.
3. Executa as requisições respeitando o teto de concorrência configurado por semáforo assíncrono.
4. Consolida os resultados individuais identificando sucessos e coletando falhas para retentativa seletiva.

## 4. Guardrails & Invariantes de Segurança
Registrar o índice original de cada item processado para assegurar mapeamento de erros individualizado.
