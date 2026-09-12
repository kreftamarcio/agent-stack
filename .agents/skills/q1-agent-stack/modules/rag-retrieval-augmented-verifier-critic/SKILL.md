---
name: rag-retrieval-augmented-verifier-critic
description: "Crítico avaliador que inspeciona o rascunho de resposta contra as evidências recuperadas antes da liberação."
domain: rag
status: unverified
source_repo: kreftamarcio/q1-agent-stack@c26ff92058c4914ea9596df541685357a924a98d:.agents/skills/q1-agent-stack/modules/rag-retrieval-augmented-verifier-critic/SKILL.md
license: MIT
---

# Rag Retrieval Augmented Verifier Critic

Submete a resposta gerada e os documentos de apoio a um nó avaliador independente (Crítico), que checa se todos os fatos são verídicos e sem alucinações.

## 1. Gatilhos de Ativação & Recusa
- **Quando Usar:** Relatórios de conformidade, pareceres de auditoria e decisões de arquitetura de alta responsabilidade.
- **Quando Recusar:** Chats de conversação informal onde baixa latência prevalece sobre auditoria dupla.

## 2. Contrato de Entrada e Saída (TypeScript / Zod)
```typescript
import { z } from "zod";

export const RagRetrievalAugmentedVerifierCriticInputSchema = z.object({
  draftResponseText: z.string(),
  supportingEvidenceList: z.array(z.string()).min(1),
  strictFactualConsistencyRequired: z.boolean().default(true)
}).strict();

export const RagRetrievalAugmentedVerifierCriticOutputSchema = z.object({
  criticVerdict: z.enum(["APPROVED", "NEEDS_REVISION", "REJECTED_HALLUCINATION"]),
  critiqueNotes: z.string(),
  verifiedFactsCount: z.number().int().nonnegative(),
  unsupportedClaimsDetected: z.array(z.string())
}).strict();

export type TRagRetrievalAugmentedVerifierCriticInput = z.infer<typeof RagRetrievalAugmentedVerifierCriticInputSchema>;
export type TRagRetrievalAugmentedVerifierCriticOutput = z.infer<typeof RagRetrievalAugmentedVerifierCriticOutputSchema>;
```

## 3. Procedimento de Execução & Algoritmo
1. Isola cada sentença factual contida no rascunho de resposta gerado pelo modelo.
2. Confronta cada asserção contra a lista de evidências recuperadas na base documental.
3. Se encontrar qualquer afirmação não sustentada, emite parecer NEEDS_REVISION ou REJECTED_HALLUCINATION.
4. Somente libera a resposta com veredito APPROVED se 100% das alegações tiverem base comprovada.

## 4. Guardrails & Invariantes de Segurança
Respostas que contenham alucinações flagrantes nunca devem receber o veredito APPROVED do nó crítico.
