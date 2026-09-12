---
name: rag-hierarchical-late-chunking
description: "Chunking hierárquico tardio (Late Chunking) calculando embeddings condicionais sobre spans de tokens preservando o contexto global do documento. Usar quando documentos longos sofrem fragmentação semântica em chunks isolados. Não usar para textos atômicos curtos (<100 tokens)."
domain: rag
status: validated
source_repo: sheenabrantleybfl8f-png/ski@5afd27b437832e23f31f0b0af923ec7b3d7bf214:.agents/skills/q1-agent-stack/modules/rag-hierarchical-late-chunking/SKILL.md
license: MIT
---

# Late Chunking Hierárquico

Módulo de recuperação avançada aplicando embeddings condicionais sobre spans de tokens de documentos completos.

## 1. Gatilhos de Ativação & Recusa
- **Quando Usar:** Documentos estruturados com dependência de referências anafóricas entre parágrafos, contratos técnicos e manuais de engenharia onde chunks convencionais perdem o sujeito gramatical.
- **Quando Recusar:** Textos curtos (<100 tokens), logs em linha única ou datasets onde o custo computacional de codificar o documento inteiro em lote excede o ganho semântico.

## 2. Contrato de Entrada e Saída
```typescript
import { z } from "zod";

export const LateChunkingInputSchema = z.object({
  fullText: z.string().min(200),
  tokenSpans: z.array(z.object({
    startToken: z.number().int().min(0),
    endToken: z.number().int().min(1),
    sectionId: z.string()
  })).min(1),
  modelId: z.string().default("jina-embeddings-v3")
}).strict();

export const LateChunkingOutputSchema = z.object({
  embeddings: z.array(z.object({
    sectionId: z.string(),
    vector: z.array(z.number()),
    tokenCount: z.number().int()
  })),
  globalNorm: z.number(),
  executionTimeMs: z.number().int()
}).strict();
```

## 3. Procedimento Executável
1. Ingerir o texto completo do documento e passá-lo pelo tokenizer mantendo o mapeamento exato de offsets de caracteres para spans de tokens.
2. Executar a passagem direta pelo modelo de transformer (encoder-only) para computar a matriz de tensores de todos os tokens em uma única inferência.
3. Para cada span de chunk definido nos limites de sentença ou parágrafo, aplicar mean pooling exclusivamente sobre a fatia correspondente da matriz de estados ocultos.
4. Aplicar normalização L2 nos vetores resultantes antes de persistir no banco vetorial.

## 4. Invariantes & Guardrails
- **maxAttempts:** 3
- **timeoutMs:** 60000
- **evidenceRequired:** true
- **Limitações:** A janela de contexto máxima do modelo do encoder (ex: 8192 tokens) deve ser respeitada; textos maiores devem usar partição com overlap mínimo de 256 tokens.
- **Circuit Breaker:** Se o cálculo do tensor estourar memória GPU/VRAM, efetuar fallback automático para chunking semântico tradicional com overlap.
