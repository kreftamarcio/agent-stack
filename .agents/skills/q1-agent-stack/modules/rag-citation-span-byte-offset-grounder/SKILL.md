---
name: rag-citation-span-byte-offset-grounder
description: "Vinculação de cada asserção gerada aos offsets exatos de bytes dos documentos fontes para procedência."
domain: rag
status: unverified
source_repo: kreftamarcio/q1-agent-stack@c26ff92058c4914ea9596df541685357a924a98d:.agents/skills/q1-agent-stack/modules/rag-citation-span-byte-offset-grounder/SKILL.md
license: MIT
---

# Rag Citation Span Byte Offset Grounder

Rastreia os limites de caracteres (start_offset, end_offset) do trecho original de onde cada fato foi extraído, permitindo verificação forense clique-a-clique.

## 1. Gatilhos de Ativação & Recusa
- **Quando Usar:** Sistemas de compliance regulatório, sumários jurídicos e auditorias técnicas em que qualquer claim deve ter prova de fonte rastreável.
- **Quando Recusar:** Geração de ideias criativas ou brainstorming de produto em que não há citação documental direta.

## 2. Contrato de Entrada e Saída (TypeScript / Zod)
```typescript
import { z } from "zod";

export const RagCitationSpanByteOffsetGrounderInputSchema = z.object({
  generatedClaim: z.string(),
  sourceDocumentText: z.string(),
  sourceDocumentId: z.string()
}).strict();

export const RagCitationSpanByteOffsetGrounderOutputSchema = z.object({
  isGrounded: z.boolean(),
  startByteOffset: z.number().int().nonnegative(),
  endByteOffset: z.number().int().nonnegative(),
  exactMatchedQuote: z.string()
}).strict();

export type TRagCitationSpanByteOffsetGrounderInput = z.infer<typeof RagCitationSpanByteOffsetGrounderInputSchema>;
export type TRagCitationSpanByteOffsetGrounderOutput = z.infer<typeof RagCitationSpanByteOffsetGrounderOutputSchema>;
```

## 3. Procedimento de Execução & Algoritmo
1. Localiza a ocorrência da asserção ou de seus termos de ancoragem chave dentro do documento fonte.
2. Registra o índice exato do byte inicial e byte final da passagem correspondente.
3. Extrai a citação literal contida entre os dois limites comprovando a equivalência.
4. Serializa o metadado de procedência em formato compatível com anotações de auditoria.

## 4. Guardrails & Invariantes de Segurança
Afirmações cujos offsets não correspondam a caracteres válidos do documento original devem ser rejeitadas na auditoria.
