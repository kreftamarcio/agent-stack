---
name: distributed-compaction-lsm-tree
description: "Gerenciamento e compactação em níveis (Leveled / Size-Tiered Compaction) em engines baseados em Log-Structured Merge Tree."
domain: distributed
status: unverified
source_repo: sheenabrantleybfl8f-png/ski@0496f69a32d5e7500f4ab969569cdf95fbc4e4af:.agents/skills/q1-agent-stack/modules/distributed-compaction-lsm-tree/SKILL.md
license: MIT
---

# Distributed Compaction Lsm Tree

Funde e desduplica SSTables imutáveis no disco, purgando tombstones e otimizando performance de leitura (Read Amplification).

## 1. Gatilhos de Ativação & Recusa
- **Quando Usar:** Engines de armazenamento de alta taxa de escrita (RocksDB, Cassandra, LevelDB).
- **Quando Recusar:** Bancos de dados relacionais tradicionais baseados em B-Trees com mutações in-place.

## 2. Contrato de Entrada e Saída (TypeScript / Zod)
```typescript
import { z } from "zod";

export const DistributedCompactionLsmTreeInputSchema = z.object({
  level: z.number().int().nonnegative(),
  sstableFiles: z.array(z.string()).min(2),
  maxSSTableSizeBytes: z.number().int().positive()
}).strict();

export const DistributedCompactionLsmTreeOutputSchema = z.object({
  compactedFiles: z.array(z.string()),
  purgedTombstones: z.number().int().nonnegative(),
  reductionPercent: z.number().min(0).max(100)
}).strict();

export type TDistributedCompactionLsmTreeInput = z.infer<typeof DistributedCompactionLsmTreeInputSchema>;
export type TDistributedCompactionLsmTreeOutput = z.infer<typeof DistributedCompactionLsmTreeOutputSchema>;
```

## 3. Procedimento de Execução & Algoritmo
1. Seleciona SSTables candidatas que excedem o threshold de saturação do nível atual.
2. Abre iteradores k-way merge ordenados pelas chaves das SSTables.
3. Para chaves repetidas, preserva apenas a versão com maior timestamp.
4. Descarta tombstones de deleção se o nível inferior não contiver dados anteriores da mesma chave.
5. Grava novas SSTables no nível subsequente e deleta com segurança os arquivos originais.

## 4. Guardrails & Invariantes de Segurança
Tombstones só podem ser expurgados quando for comprovado que níveis inferiores não contêm dados da chave.
