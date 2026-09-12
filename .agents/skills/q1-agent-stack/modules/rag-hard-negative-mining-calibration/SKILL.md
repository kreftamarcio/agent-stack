---
name: rag-hard-negative-mining-calibration
description: "Mineração de negativos difíceis (Hard Negatives) e calibração de modelos de embedding para vocabulários de nicho. Usar em fluxos avançados de RAG e governança de contexto. Não usar fora de pipelines de IA/ML."
domain: rag
status: validated
source_repo: sheenabrantleybfl8f-png/ski@5afd27b437832e23f31f0b0af923ec7b3d7bf214:.agents/skills/q1-agent-stack/modules/rag-hard-negative-mining-calibration/SKILL.md
license: MIT
---

# Rag Hard Negative Mining Calibration

Módulo de alta especialização para pipelines determinísticos de Retrieval-Augmented Generation (RAG).

## 1. Gatilhos de Ativação & Recusa
- **Quando Usar:** Implementação técnica e execução sob o padrão `rag-hard-negative-mining-calibration`, quando alta precisão semântica e governança de dados forem mandatórias.
- **Quando Recusar:** Tarefas triviais de texto estático, execuções sem validação ou cenários onde dados não auditados possam contaminar o contexto.

## 2. Contrato de Entrada e Saída
```typescript
import { z } from "zod";

export const RagHardNegativeMiningCalibrationInputSchema = z.object({
  query: z.string().min(3),
  collectionId: z.string(),
  threshold: z.number().min(0).max(1).default(0.75),
  maxResults: z.number().int().min(1).max(50).default(10)
}).strict();

export const RagHardNegativeMiningCalibrationOutputSchema = z.object({
  results: z.array(z.object({
    id: z.string(),
    score: z.number(),
    payload: z.record(z.any())
  })),
  totalEvaluated: z.number().int(),
  latencyMs: z.number().int()
}).strict();
```

## 3. Procedimento Executável
1. Validar o payload de entrada contra o schema `RagHardNegativeMiningCalibrationInputSchema`.
2. Executar a etapa de processamento canônico de rag-hard-negative-mining-calibration garantindo isolamento e tolerância a falhas.
3. Filtrar os resultados com base no limiar determinístico de corte semântico.
4. Serializar e registrar a evidência de recuperação com carimbo temporal auditável.

## 4. Invariantes & Guardrails
- **maxAttempts:** 3
- **timeoutMs:** 30000
- **evidenceRequired:** true
- **Limitações:** Nenhuma chamada em lote não-idempotente é autorizada; falhas devem retornar lista vazia e registrar o evento de circuit breaker.
