---
name: rag-hypothetical-document-embedding-hyde
description: "Expansão de consultas via geração de documentos hipotéticos (HyDE) gerados por LLM para casamento vetorial denso."
domain: rag
status: unverified
source_repo: kreftamarcio/q1-agent-stack@c26ff92058c4914ea9596df541685357a924a98d:.agents/skills/q1-agent-stack/modules/rag-hypothetical-document-embedding-hyde/SKILL.md
license: MIT
---

# Rag Hypothetical Document Embedding Hyde

Gera um rascunho hipotético de resposta para a pergunta do usuário e utiliza o embedding desse documento fictício para buscar documentos reais semelhantes no índice vetorial.

## 1. Gatilhos de Ativação & Recusa
- **Quando Usar:** Consultas abstratas, incompletas ou formuladas como perguntas sem termos léxicos compartilhados com a base de conhecimento.
- **Quando Recusar:** Busca por números de versão de pacotes, códigos de erro exatos ou identificadores determinísticos conhecidos.

## 2. Contrato de Entrada e Saída (TypeScript / Zod)
```typescript
import { z } from "zod";

export const RagHypotheticalDocumentEmbeddingHydeInputSchema = z.object({
  originalQuery: z.string(),
  hypotheticalDocTemplate: z.string().optional(),
  temperature: z.number().min(0).max(1).default(0.2)
}).strict();

export const RagHypotheticalDocumentEmbeddingHydeOutputSchema = z.object({
  hypotheticalDocumentText: z.string(),
  embeddingGenerated: z.boolean(),
  vectorSearchTriggered: z.boolean(),
  groundedPassagesFound: z.number().int().nonnegative()
}).strict();

export type TRagHypotheticalDocumentEmbeddingHydeInput = z.infer<typeof RagHypotheticalDocumentEmbeddingHydeInputSchema>;
export type TRagHypotheticalDocumentEmbeddingHydeOutput = z.infer<typeof RagHypotheticalDocumentEmbeddingHydeOutputSchema>;
```

## 3. Procedimento de Execução & Algoritmo
1. Submete a consulta original a um modelo gerador rápido instruindo-o a simular um trecho de resposta plausível.
2. Captura o texto do documento hipotético sem assumi-lo como verdade factual final.
3. Computa o embedding vetorial do texto hipotético gerado.
4. Executa a busca no banco vetorial utilizando o vetor derivado para recuperar passagens documentais autênticas.

## 4. Guardrails & Invariantes de Segurança
O documento hipotético gerado nunca deve ser injetado diretamente na resposta final sem validação nos documentos reais.
