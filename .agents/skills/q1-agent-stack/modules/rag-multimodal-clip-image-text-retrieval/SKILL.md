---
name: rag-multimodal-clip-image-text-retrieval
description: "Recuperação multimodal conjunta alinhando capturas de tela, diagramas e código-fonte no espaço vetorial CLIP/SigLIP."
domain: rag
status: unverified
source_repo: kreftamarcio/q1-agent-stack@c26ff92058c4914ea9596df541685357a924a98d:.agents/skills/q1-agent-stack/modules/rag-multimodal-clip-image-text-retrieval/SKILL.md
license: MIT
---

# Rag Multimodal Clip Image Text Retrieval

Indexa simultaneamente representações visuais de telas e snippets de código em um único espaço latente, permitindo buscar imagens usando consultas de texto e vice-versa.

## 1. Gatilhos de Ativação & Recusa
- **Quando Usar:** Agentes que desenvolvem interfaces gráficas (frontend UI) precisando referenciar mockups e design tokens visuais.
- **Quando Recusar:** Bases de código de infraestrutura e serviços backend headless sem interface de usuário.

## 2. Contrato de Entrada e Saída (TypeScript / Zod)
```typescript
import { z } from "zod";

export const RagMultimodalClipImageTextRetrievalInputSchema = z.object({
  modalQueryType: z.enum(["TEXT_TO_IMAGE", "IMAGE_TO_TEXT", "CROSS_MODAL"]),
  rawInputData: z.string(),
  targetModality: z.enum(["IMAGE", "CODE", "DOCUMENT"])

}).strict();

export const RagMultimodalClipImageTextRetrievalOutputSchema = z.object({
  matchedAssets: z.array(z.object({
    assetUri: z.string(),
    similarityScore: z.number().min(0).max(1),
    modalityType: z.string()
  })),
  crossModalRetrievalSuccess: z.boolean()
}).strict();

export type TRagMultimodalClipImageTextRetrievalInput = z.infer<typeof RagMultimodalClipImageTextRetrievalInputSchema>;
export type TRagMultimodalClipImageTextRetrievalOutput = z.infer<typeof RagMultimodalClipImageTextRetrievalOutputSchema>;
```

## 3. Procedimento de Execução & Algoritmo
1. Converte a entrada multimodal (texto ou imagem Base64) em embedding via encoder SigLIP/CLIP.
2. Executa busca por proximidade vetorial contra o índice conjunto de ativos visuais e textuais.
3. Normaliza os escores de similaridade跨modal através de calibração de temperatura.
4. Retorna os diagramas e trechos de código correspondentes mais aderentes à intenção do design.

## 4. Guardrails & Invariantes de Segurança
Imagens sem resolução mínima (menores que 64x64 pixels) devem ser rejeitadas da indexação multimodal.
