---
name: anti-hallucination-fallacy-identification-engine
description: "Identificador de falácias formais e informais (ad hominem, espantalho, falsa dicotomia, apelo à autoridade) em respostas argumentativas."
domain: anti-hallucination
status: unverified
source_repo: kreftamarcio/q1-agent-stack@f4f8be29b129502aecb8624940530915f04c380f:.agents/skills/q1-agent-stack/modules/anti-hallucination-fallacy-identification-engine/SKILL.md
license: MIT
---

# Anti Hallucination Fallacy Identification Engine

Mapeia a estrutura argumentativa e identifica padrões lógicos inválidos que tentam mascarar a ausência de fatos com retórica falaciosa.

## 1. Gatilhos de Ativação & Recusa
- **Quando Usar:** Auditoria de debates, análise de peças argumentativas e sistemas de tomada de decisão colegiada.
- **Quando Recusar:** Geração técnica puramente procedural sem conteúdo argumentativo.

## 2. Contrato de Entrada e Saída (TypeScript / Zod)
```typescript
import { z } from "zod";

export const AntiHallucinationFallacyIdentificationEngineInputSchema = z.object({
  argumentText: z.string().min(30)
}).strict();

export const AntiHallucinationFallacyIdentificationEngineOutputSchema = z.object({
  hasFallacies: z.boolean(),
  identifiedFallacies: z.array(z.object({
    type: z.string(),
    snippet: z.string(),
    explanation: z.string()
  })),
  argumentValidityScore: z.number().min(0).max(1)
}).strict();

export type TAntiHallucinationFallacyIdentificationEngineInput = z.infer<typeof AntiHallucinationFallacyIdentificationEngineInputSchema>;
export type TAntiHallucinationFallacyIdentificationEngineOutput = z.infer<typeof AntiHallucinationFallacyIdentificationEngineOutputSchema>;
```

## 3. Procedimento de Execução & Algoritmo
1. Isola premissas, evidências apresentadas e conclusões do argumento.
2. Aplica catálogo de detecção de falácias formais e informais reconhecidas.
3. Aponta o trecho exato onde a regra de inferência válida foi violada.
4. Sugere reformulação lógica válida baseada em dados objetivos.

## 4. Guardrails & Invariantes de Segurança
Argumentos contaminados por falácias graves são desqualificados de notas técnicas e pareceres conclusivos.
