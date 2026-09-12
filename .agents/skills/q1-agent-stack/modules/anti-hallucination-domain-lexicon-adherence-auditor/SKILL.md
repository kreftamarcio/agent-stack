---
name: anti-hallucination-domain-lexicon-adherence-auditor
description: "Auditoria de adesão a glossários e vocabulários controlados em domínios regulados (SNOMED, ISO, termos contábeis)."
domain: anti-hallucination
status: unverified
source_repo: kreftamarcio/q1-agent-stack@f4f8be29b129502aecb8624940530915f04c380f:.agents/skills/q1-agent-stack/modules/anti-hallucination-domain-lexicon-adherence-auditor/SKILL.md
license: MIT
---

# Anti Hallucination Domain Lexicon Adherence Auditor

Verifica se os termos técnicos utilizados na resposta aderem rigorosamente ao léxico canônico oficial sem jargões inventados.

## 1. Gatilhos de Ativação & Recusa
- **Quando Usar:** Documentações farmacêuticas, relatórios contábeis e especificações aeronáuticas.
- **Quando Recusar:** Comunicações informais e materiais de marketing criativo.

## 2. Contrato de Entrada e Saída (TypeScript / Zod)
```typescript
import { z } from "zod";

export const AntiHallucinationDomainLexiconAdherenceAuditorInputSchema = z.object({
  text: z.string(),
  controlledLexicon: z.array(z.string()).min(5)
}).strict();

export const AntiHallucinationDomainLexiconAdherenceAuditorOutputSchema = z.object({
  adherenceScore: z.number().min(0).max(1),
  unrecognizedTerms: z.array(z.string()),
  suggestedSubstitutions: z.record(z.string())
}).strict();

export type TAntiHallucinationDomainLexiconAdherenceAuditorInput = z.infer<typeof AntiHallucinationDomainLexiconAdherenceAuditorInputSchema>;
export type TAntiHallucinationDomainLexiconAdherenceAuditorOutput = z.infer<typeof AntiHallucinationDomainLexiconAdherenceAuditorOutputSchema>;
```

## 3. Procedimento de Execução & Algoritmo
1. Extrai termos técnicos e compostos nominais do texto.
2. Cruza cada termo contra o glossário oficial autorizado.
3. Sinaliza neologismos ou aproximações coloquiais que violam a nomenclatura padrão.
4. Propõe as correções canônicas de vocabulário controlado.

## 4. Guardrails & Invariantes de Segurança
Termos técnicos informais ou fora da norma regulamentar não podem ser aprovados em documentos técnicos de missão crítica.
