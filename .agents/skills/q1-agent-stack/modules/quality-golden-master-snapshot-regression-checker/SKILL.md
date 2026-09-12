---
name: quality-golden-master-snapshot-regression-checker
description: "Auditoria de regressão estrutural comparando saídas canônicas com snapshots de referência serializados."
domain: quality
status: unverified
source_repo: kreftamarcio/q1-agent-stack@01bf1d9429af47e19301926412b9672b1ba8a751:.agents/skills/q1-agent-stack/modules/quality-golden-master-snapshot-regression-checker/SKILL.md
license: MIT
---

# Quality Golden Master Snapshot Regression Checker

Captura e valida snapshots determinísticos de payload, ASTs ou árvores DOM contra cópias de ouro históricas aprovadas, emitindo diffs visuais precisos em caso de desvio.

## 1. Gatilhos de Ativação & Recusa
- **Quando Usar:** Refatoração de rotinas legadas sem testes prévios onde a saída final deve permanecer estritamente idêntica byte a byte.
- **Quando Recusar:** Endpoints com dados não determinísticos contendo timestamps, UUIDs aleatórios ou chaves voláteis sem sanitização prévia.

## 2. Contrato de Entrada e Saída (TypeScript / Zod)
```typescript
import { z } from "zod";

export const QualityGoldenMasterSnapshotRegressionCheckerInputSchema = z.object({
  currentPayload: z.unknown(),
  goldenSnapshotPath: z.string(),
  volatileKeyMasks: z.array(z.string()).default([])
}).strict();

export const QualityGoldenMasterSnapshotRegressionCheckerOutputSchema = z.object({
  isIdentical: z.boolean(),
  structuralDiff: z.string().optional(),
  updatedSnapshotRequired: z.boolean()
}).strict();

export type TQualityGoldenMasterSnapshotRegressionCheckerInput = z.infer<typeof QualityGoldenMasterSnapshotRegressionCheckerInputSchema>;
export type TQualityGoldenMasterSnapshotRegressionCheckerOutput = z.infer<typeof QualityGoldenMasterSnapshotRegressionCheckerOutputSchema>;
```

## 3. Procedimento de Execução & Algoritmo
1. Normaliza as chaves do payload atual substituindo valores voláteis mascarados por marcadores fixos.
2. Serializa a estrutura em formato canônico JSON ordenado por chave.
3. Carrega o snapshot mestre existente e realiza comparação estrita caractere por caractere.
4. Se houver divergência, gera o diff unificado destacando adições, exclusões e modificações.

## 4. Guardrails & Invariantes de Segurança
Proibir atualização cega de snapshot via flag sem justificativa auditada no histórico de commits.
