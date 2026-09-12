---
name: quality-memory-leak-heap-snapshot-comparator
description: "Detecção de vazamento de memória comparando instantâneos de heap antes e depois de cargas de trabalho."
domain: quality
status: unverified
source_repo: sheenabrantleybfl8f-png/ski@01bf1d9429af47e19301926412b9672b1ba8a751:.agents/skills/q1-agent-stack/modules/quality-memory-leak-heap-snapshot-comparator/SKILL.md
license: MIT
---

# Quality Memory Leak Heap Snapshot Comparator

Coleta e analisa múltiplos snapshots de alocação de memória V8/JVM identificando objetos retidos, referências circulares esquecidas e crescimento contínuo de memória sem desalocação.

## 1. Gatilhos de Ativação & Recusa
- **Quando Usar:** Processos de longa duração, background workers, servidores HTTP e serviços com consumo progressivo de RAM.
- **Quando Recusar:** Scripts de execução única de curta duração (CLI tools pontuais).

## 2. Contrato de Entrada e Saída (TypeScript / Zod)
```typescript
import { z } from "zod";

export const QualityMemoryLeakHeapSnapshotComparatorInputSchema = z.object({
  initialSnapshotPath: z.string(),
  postWorkloadSnapshotPath: z.string(),
  topRetainedClassesCount: z.number().int().positive().default(10)
}).strict();

export const QualityMemoryLeakHeapSnapshotComparatorOutputSchema = z.object({
  leakSuspected: z.boolean(),
  memoryGrowthBytes: z.number(),
  leakingRetainedClasses: z.array(z.object({
    className: z.string(),
    instanceCountDelta: z.number(),
    retainedSizeDeltaBytes: z.number()
  }))
}).strict();

export type TQualityMemoryLeakHeapSnapshotComparatorInput = z.infer<typeof QualityMemoryLeakHeapSnapshotComparatorInputSchema>;
export type TQualityMemoryLeakHeapSnapshotComparatorOutput = z.infer<typeof QualityMemoryLeakHeapSnapshotComparatorOutputSchema>;
```

## 3. Procedimento de Execução & Algoritmo
1. Força a execução manual do coletor de lixo (GC) e captura o snapshot de memória inicial.
2. Executa a rotina de trabalho ou lote de requisições repetidas vezes.
3. Força novamente o coletor de lixo e captura o segundo snapshot.
4. Compara a contagem de instâncias e bytes retidos por classe identificando entidades que não foram liberadas.

## 4. Guardrails & Invariantes de Segurança
Garantir a execução explícita do coletor de lixo antes de cada snapshot para eliminar falsos positivos de memória transitória.
