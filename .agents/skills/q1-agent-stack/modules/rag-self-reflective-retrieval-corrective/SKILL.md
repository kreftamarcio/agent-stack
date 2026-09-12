---
name: rag-self-reflective-retrieval-corrective
description: "RAG auto-corretivo (Self-RAG / CRAG) que avalia a relevância das passagens e busca na web caso insuficiente."
domain: rag
status: unverified
source_repo: kreftamarcio/q1-agent-stack@c26ff92058c4914ea9596df541685357a924a98d:.agents/skills/q1-agent-stack/modules/rag-self-reflective-retrieval-corrective/SKILL.md
license: MIT
---

# Rag Self Reflective Retrieval Corrective

Classifica a qualidade das passagens recuperadas em 'CORRETO', 'INCORRETO' ou 'AMBÍGUO'. Se a base interna for insuficiente, aciona busca externa complementar.

## 1. Gatilhos de Ativação & Recusa
- **Quando Usar:** Pipelines de resposta a dúvidas corporativas onde respostas desatualizadas ou irrelevantes causam alucinações graves.
- **Quando Recusar:** Ambientes isolados (air-gapped) sem acesso permitido à rede externa ou fontes terceiras.

## 2. Contrato de Entrada e Saída (TypeScript / Zod)
```typescript
import { z } from "zod";

export const RagSelfReflectiveRetrievalCorrectiveInputSchema = z.object({
  query: z.string(),
  retrievedPassages: z.array(z.string()).min(1),
  allowWebFallback: z.boolean().default(true)
}).strict();

export const RagSelfReflectiveRetrievalCorrectiveOutputSchema = z.object({
  evaluationVerdict: z.enum(["CORRECT", "AMBIGUOUS", "INCORRECT"]),
  confidenceScore: z.number().min(0).max(1),
  webSearchTriggered: z.boolean(),
  finalKnowledgeContext: z.array(z.string())
}).strict();

export type TRagSelfReflectiveRetrievalCorrectiveInput = z.infer<typeof RagSelfReflectiveRetrievalCorrectiveInputSchema>;
export type TRagSelfReflectiveRetrievalCorrectiveOutput = z.infer<typeof RagSelfReflectiveRetrievalCorrectiveOutputSchema>;
```

## 3. Procedimento de Execução & Algoritmo
1. Avalia se os trechos recuperados contêm fatos suficientes para responder à pergunta sem extrapolação.
2. Se as evidências forem insuficientes ou contraditórias, classifica o estado como AMBIGUOUS ou INCORRECT.
3. Caso permitido, dispara busca direcionada na web reformulando termos para obter dados atualizados.
4. Concatena os resultados refinados com os dados válidos internos e monta o contexto seguro.

## 4. Guardrails & Invariantes de Segurança
Se o veredito for INCORRECT e a busca web estiver desabilitada, o sistema deve acionar abstenção com recusa explícita.
