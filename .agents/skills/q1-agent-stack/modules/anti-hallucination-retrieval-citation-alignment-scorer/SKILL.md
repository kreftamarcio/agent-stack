---
name: anti-hallucination-retrieval-citation-alignment-scorer
description: "Cálculo matricial de cobertura e precisão entre citações indexadas no texto gerado e passagens reais dos documentos de suporte."
domain: anti-hallucination
status: unverified
source_repo: sheenabrantleybfl8f-png/ski@f4f8be29b129502aecb8624940530915f04c380f:.agents/skills/q1-agent-stack/modules/anti-hallucination-retrieval-citation-alignment-scorer/SKILL.md
license: MIT
---

# Anti Hallucination Retrieval Citation Alignment Scorer

Verifica se as citações [1], [2] inseridas pelo modelo realmente contêm a sustentação direta da sentença que as referencia.

## 1. Gatilhos de Ativação & Recusa
- **Quando Usar:** Sistemas de busca generativa e assistentes com citação inline.
- **Quando Recusar:** Geração puramente sumária sem mecanismo de citação explícita.

## 2. Contrato de Entrada e Saída (TypeScript / Zod)
```typescript
import { z } from "zod";

export const AntiHallucinationRetrievalCitationAlignmentScorerInputSchema = z.object({
  claimWithCitations: z.string(),
  sourcePassages: z.record(z.string())
}).strict();

export const AntiHallucinationRetrievalCitationAlignmentScorerOutputSchema = z.object({
  alignmentScore: z.number().min(0).max(1),
  unsupportedCitations: z.array(z.string()),
  missingCitations: z.array(z.string()),
  isValid: z.boolean()
}).strict();

export type TAntiHallucinationRetrievalCitationAlignmentScorerInput = z.infer<typeof AntiHallucinationRetrievalCitationAlignmentScorerInputSchema>;
export type TAntiHallucinationRetrievalCitationAlignmentScorerOutput = z.infer<typeof AntiHallucinationRetrievalCitationAlignmentScorerOutputSchema>;
```

## 3. Procedimento de Execução & Algoritmo
1. Extrai marcadores de citação e mapeia para a passagem de fonte referenciada.
2. Executa alinhamento n-gram e semântico entre a sentença citadora e a fonte.
3. Identifica citações 'fantasmas' (a fonte citada não fala sobre o tema).
4. Atesta se 100% das asserções factuais possuem respaldo comprovado.

## 4. Guardrails & Invariantes de Segurança
Citações inexistentes ou desalinhadas invalidam a totalidade do claim no qual foram ancoradas.
