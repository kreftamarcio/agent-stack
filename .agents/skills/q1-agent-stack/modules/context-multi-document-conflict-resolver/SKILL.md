---
name: context-multi-document-conflict-resolver
description: "Detecção e resolução de inconsistências e contradições factuais entre múltiplos documentos fontes."
domain: context
status: unverified
source_repo: sheenabrantleybfl8f-png/ski@ce3c5c2a386bafedd05ab1500a5a18ed8aed3a18:.agents/skills/q1-agent-stack/modules/context-multi-document-conflict-resolver/SKILL.md
license: MIT
---

# Context Multi Document Conflict Resolver

Identifica afirmações mutuamente exclusivas em diferentes fontes de informação no contexto (ex: versões antigas vs recentes de uma API) e resolve a verdade.

## 1. Gatilhos de Ativação & Recusa
- **Quando Usar:** Atualizações de versões de SDKs e migrações de infraestrutura onde existem manuais legados e novos no repositório.
- **Quando Recusar:** Bases de dados com fonte única centralizada e imutável de verdade.

## 2. Contrato de Entrada e Saída (TypeScript / Zod)
```typescript
import { z } from "zod";

export const ContextMultiDocumentConflictResolverInputSchema = z.object({
  conflictKeyConcept: z.string(),
  conflictingDocumentPassages: z.array(z.object({
    passageId: z.string(),
    content: z.string(),
    timestampIso: z.string().datetime(),
    authorityScore: z.number().min(0).max(1)
  })).min(2)
}).strict();

export const ContextMultiDocumentConflictResolverOutputSchema = z.object({
  resolvedFact: z.string(),
  winningPassageId: z.string(),
  resolutionRationale: z.string(),
  conflictResolved: z.boolean()
}).strict();

export type TContextMultiDocumentConflictResolverInput = z.infer<typeof ContextMultiDocumentConflictResolverInputSchema>;
export type TContextMultiDocumentConflictResolverOutput = z.infer<typeof ContextMultiDocumentConflictResolverOutputSchema>;
```

## 3. Procedimento de Execução & Algoritmo
1. Localiza os trechos em conflito confrontando afirmações lógicas e valores numéricos.
2. Aplica matriz de resolução de autoridade priorizando documentos oficiais com timestamp mais recente.
3. Descarta as asserções obsoletas do documento derrotado.
4. Emite a conclusão reconciliada e anexa nota explicativa de histórico da transição no contexto.

## 4. Guardrails & Invariantes de Segurança
Em caso de empate de autoridade e recência, acionar recusa com pedido de confirmação de fonte pelo operador.
