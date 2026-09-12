---
name: rag-cross-lingual-multilingual-retriever
description: "Recuperação multilíngue transparente mapeando consultas em português para passagens técnicas em inglês."
domain: rag
status: unverified
source_repo: kreftamarcio/q1-agent-stack@c26ff92058c4914ea9596df541685357a924a98d:.agents/skills/q1-agent-stack/modules/rag-cross-lingual-multilingual-retriever/SKILL.md
license: MIT
---

# Rag Cross Lingual Multilingual Retriever

Permite que desenvolvedores pesquisem em português do Brasil enquanto o mecanismo recupera documentos e manuais técnicos escritos em inglês sem perda semântica.

## 1. Gatilhos de Ativação & Recusa
- **Quando Usar:** Equipes de desenvolvimento em países lusófonos que interagem com documentações internacionais de open-source.
- **Quando Recusar:** Bases onde todos os documentos e todas as consultas são rigorosamente redigidos no mesmo idioma.

## 2. Contrato de Entrada e Saída (TypeScript / Zod)
```typescript
import { z } from "zod";

export const RagCrossLingualMultilingualRetrieverInputSchema = z.object({
  sourceQueryText: z.string(),
  detectedSourceLanguage: z.string().default("pt-BR"),
  targetIndexLanguage: z.string().default("en-US")
}).strict();

export const RagCrossLingualMultilingualRetrieverOutputSchema = z.object({
  alignedMultilingualEmbeddings: z.array(z.number()),
  translatedQueryRepresentation: z.string(),
  retrievalSuccess: z.boolean()
}).strict();

export type TRagCrossLingualMultilingualRetrieverInput = z.infer<typeof RagCrossLingualMultilingualRetrieverInputSchema>;
export type TRagCrossLingualMultilingualRetrieverOutput = z.infer<typeof RagCrossLingualMultilingualRetrieverOutputSchema>;
```

## 3. Procedimento de Execução & Algoritmo
1. Detecta o idioma da consulta do usuário e mapeia termos técnicos para vocabulário internacional.
2. Converte a consulta em embedding via modelo de representação multilíngue alinhado (ex: Cohere Multilingual / mE5).
3. Realiza a busca no índice contendo documentos em inglês.
4. Retorna as passagens recuperadas prontas para que o modelo de geração responda no idioma original do usuário.

## 4. Guardrails & Invariantes de Segurança
Manter a consistência na resposta gerada: se a pergunta for em português, a resposta deve ser gerada em português.
