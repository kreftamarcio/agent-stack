---
name: anti-hallucination-entity-disambiguation-knowledge-grounding
description: "Desambiguação canônica de entidades nomeadas ancorando pessoas, empresas, APIs e produtos a identificadores únicos universais."
domain: anti-hallucination
status: unverified
source_repo: sheenabrantleybfl8f-png/ski@f4f8be29b129502aecb8624940530915f04c380f:.agents/skills/q1-agent-stack/modules/anti-hallucination-entity-disambiguation-knowledge-grounding/SKILL.md
license: MIT
---

# Anti Hallucination Entity Disambiguation Knowledge Grounding

Mapeia menções de entidades para URIs/IDs em bases de conhecimento canônicas (Wikidata, OpenAlex, bases corporativas).

## 1. Gatilhos de Ativação & Recusa
- **Quando Usar:** Processamento de nomes com múltiplos homônimos ou termos técnicos polissêmicos.
- **Quando Recusar:** Textos conceituais genéricos sem menções a entidades específicas de mercado.

## 2. Contrato de Entrada e Saída (TypeScript / Zod)
```typescript
import { z } from "zod";

export const AntiHallucinationEntityDisambiguationKnowledgeGroundingInputSchema = z.object({
  surfaceMention: z.string(),
  contextSnippet: z.string(),
  candidateEntities: z.array(z.object({
    canonicalId: z.string(),
    label: z.string(),
    description: z.string()
  }))
}).strict();

export const AntiHallucinationEntityDisambiguationKnowledgeGroundingOutputSchema = z.object({
  resolvedEntityId: z.string().nullable(),
  disambiguationConfidence: z.number().min(0).max(1),
  isAmbiguous: z.boolean()
}).strict();

export type TAntiHallucinationEntityDisambiguationKnowledgeGroundingInput = z.infer<typeof AntiHallucinationEntityDisambiguationKnowledgeGroundingInputSchema>;
export type TAntiHallucinationEntityDisambiguationKnowledgeGroundingOutput = z.infer<typeof AntiHallucinationEntityDisambiguationKnowledgeGroundingOutputSchema>;
```

## 3. Procedimento de Execução & Algoritmo
1. Extrai atributos de contexto da menção na sentença.
2. Computa similaridade vetorial e sobreposição simbólica com cada candidato.
3. Se o score do candidato líder superar o segundo por margem segura, resolve a entidade.
4. Caso contrário, marca como ambíguo e solicita desambiguação.

## 4. Guardrails & Invariantes de Segurança
Proibido assumir a identidade de entidade mais popular se o contexto sugerir outro candidato.
