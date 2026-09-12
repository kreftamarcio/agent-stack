---
name: anti-hallucination-unreferenced-pronoun-resolver
description: "Resolução rigorosa de correferência que detecta pronomes sem antecedente claro que induzem o modelo a atribuir atos à pessoa errada."
domain: anti-hallucination
status: unverified
source_repo: kreftamarcio/q1-agent-stack@f4f8be29b129502aecb8624940530915f04c380f:.agents/skills/q1-agent-stack/modules/anti-hallucination-unreferenced-pronoun-resolver/SKILL.md
license: MIT
---

# Anti Hallucination Unreferenced Pronoun Resolver

Identifica pronomes de terceira pessoa ambíguos e força a substituição pelo substantivo próprio antecedente correto.

## 1. Gatilhos de Ativação & Recusa
- **Quando Usar:** Textos históricos, biográficos, processos jurídicos e atas de reuniões multi-participante.
- **Quando Recusar:** Textos poéticos ou ficcionais onde a ambiguidade é recurso de estilo intencional.

## 2. Contrato de Entrada e Saída (TypeScript / Zod)
```typescript
import { z } from "zod";

export const AntiHallucinationUnreferencedPronounResolverInputSchema = z.object({
  passage: z.string().min(20)
}).strict();

export const AntiHallucinationUnreferencedPronounResolverOutputSchema = z.object({
  resolvedPassage: z.string(),
  ambiguitiesFound: z.number().int().nonnegative(),
  resolvedPronouns: z.array(z.object({
    pronoun: z.string(),
    resolvedTo: z.string()
  }))
}).strict();

export type TAntiHallucinationUnreferencedPronounResolverInput = z.infer<typeof AntiHallucinationUnreferencedPronounResolverInputSchema>;
export type TAntiHallucinationUnreferencedPronounResolverOutput = z.infer<typeof AntiHallucinationUnreferencedPronounResolverOutputSchema>;
```

## 3. Procedimento de Execução & Algoritmo
1. Mapeia todas as anáforas e catáforas pronominais na sentença.
2. Rastreia os substantivos candidatos no parágrafo antecedente.
3. Se houver mais de um candidato de mesmo gênero/número sem pista semântica forte, marca ambiguidade.
4. Substitui o pronome pela entidade desambiguada.

## 4. Guardrails & Invariantes de Segurança
Não substituir pronomes por adivinhação quando múltiplos sujeitos forem plausíveis no contexto.
