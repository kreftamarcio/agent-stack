---
name: rag-colbert-late-interaction
description: "Recuperação densa multivetorial por interação tardia ColBERTv2 com operador MaxSim sobre tensores de tokens. Usar quando alta precisão semântica e alinhamento granular de tokens são mandatórios. Não usar para coleções vetoriais massivas com restrição estrita de RAM."
domain: rag
status: validated
source_repo: sheenabrantleybfl8f-png/ski@5afd27b437832e23f31f0b0af923ec7b3d7bf214:.agents/skills/q1-agent-stack/modules/rag-colbert-late-interaction/SKILL.md
license: MIT
---

# ColBERTv2 Late Interaction

Recuperação multivetorial granular por interação tardia token-a-token com score MaxSim.

## 1. Gatilhos de Ativação & Recusa
- **Quando Usar:** Casos de uso de busca técnica profunda onde palavras-chave isoladas ou dependências sintáticas sutis alteram o sentido de forma crítica (ex: código-fonte, APIs, pareceres jurídicos).
- **Quando Recusar:** Sistemas de baixa latência em hardware embarcado sem aceleração matricial ou coleções de documentos acima de 10 milhões de chunks sem quantização PLAID.

## 2. Contrato de Entrada e Saída
```typescript
import { z } from "zod";

export const ColBertQuerySchema = z.object({
  query: z.string().min(3),
  topK: z.number().int().min(1).max(100).default(10),
  indexName: z.string()
}).strict();

export const ColBertResultSchema = z.object({
  hits: z.array(z.object({
    docId: z.string(),
    maxSimScore: z.number(),
    matchedTokens: z.array(z.string())
  })),
  evaluatedCandidates: z.number().int()
}).strict();
```

## 3. Procedimento Executável
1. Computar os vetores de dimensionalidade reduzida (ex: 128-d) para cada token da consulta usando a rede feedforward de compressão do ColBERT.
2. Consultar o índice invertido residual PLAID para selecionar os clusters centróides candidatos de documentos.
3. Para cada documento nos centróides candidatos, executar a operação MaxSim: somar os valores máximos de similaridade por cosseno entre cada vetor de token da query e todos os vetores do documento.
4. Ordenar os documentos pelo score MaxSim decrescente e retornar os top-K.

## 4. Invariantes & Guardrails
- **maxAttempts:** 3
- **timeoutMs:** 30000
- **evidenceRequired:** true
- **Segurança de Memória:** O número de centróides descompactados por query não pode exceder o teto de 1024 para evitar estouro de heap.
