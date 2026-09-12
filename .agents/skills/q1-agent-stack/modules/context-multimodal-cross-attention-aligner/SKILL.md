---
name: context-multimodal-cross-attention-aligner
description: "Alinhamento e fusão de embeddings visuais e textuais em espaço de contexto unificado com poda de ruído."
domain: context
status: unverified
source_repo: kreftamarcio/q1-agent-stack@ce3c5c2a386bafedd05ab1500a5a18ed8aed3a18:.agents/skills/q1-agent-stack/modules/context-multimodal-cross-attention-aligner/SKILL.md
license: MIT
---

# Context Multimodal Cross Attention Aligner

Mapeia descritores visuais de capturas de tela e diagramas diretamente para blocos de texto correspondentes no contexto, descartando pixels repetitivos.

## 1. Gatilhos de Ativação & Recusa
- **Quando Usar:** Agentes que operam interfaces gráficas (Computer Use, Playwright) combinando DOM e screenshots.
- **Quando Recusar:** Processamento puramente textual de APIs e scripts backend.

## 2. Contrato de Entrada e Saída (TypeScript / Zod)
```typescript
import { z } from "zod";

export const ContextMultimodalCrossAttentionAlignerInputSchema = z.object({
  imageEmbeddingsDimension: z.number().int().positive(),
  textTokensCount: z.number().int().positive(),
  visualRegionsOfInterest: z.array(z.object({
    regionId: z.string(),
    coordinates: z.array(z.number()).length(4),
    salienceScore: z.number().min(0).max(1)
  })).min(1)
}).strict();

export const ContextMultimodalCrossAttentionAlignerOutputSchema = z.object({
  alignedContextPayload: z.record(z.any()),
  noiseTokensPrunedPercent: z.number().min(0).max(100),
  crossModalAlignmentScore: z.number().min(0).max(1)
}).strict();

export type TContextMultimodalCrossAttentionAlignerInput = z.infer<typeof ContextMultimodalCrossAttentionAlignerInputSchema>;
export type TContextMultimodalCrossAttentionAlignerOutput = z.infer<typeof ContextMultimodalCrossAttentionAlignerOutputSchema>;
```

## 3. Procedimento de Execução & Algoritmo
1. Analisa as regiões visuais de interesse identificando áreas com alta densidade de informação.
2. Descarta regiões com cores de fundo uniformes ou elementos estáticos redundantes.
3. Vincula cada vetor de embedding visual aos elementos semânticos do DOM associado.
4. Intercala os tokens visuais comprimidos na linha do tempo do contexto conversacional.

## 4. Guardrails & Invariantes de Segurança
Regiões contendo textos de erro ou caixas de diálogo modais nunca devem ser descartadas pela poda de ruído.
