---
name: anti-hallucination-source-provenance-sha256-tracker
description: "Rastreamento criptográfico de procedência vinculando cada sentença ao hash SHA-256 da passagem primária imutável."
domain: anti-hallucination
status: unverified
source_repo: kreftamarcio/q1-agent-stack@f4f8be29b129502aecb8624940530915f04c380f:.agents/skills/q1-agent-stack/modules/anti-hallucination-source-provenance-sha256-tracker/SKILL.md
license: MIT
---

# Anti Hallucination Source Provenance Sha256 Tracker

Gera prova criptográfica de ancoragem gravando o hash SHA-256 e offsets de bytes do texto exato de onde a informação foi extraída.

## 1. Gatilhos de Ativação & Recusa
- **Quando Usar:** Auditorias de conformidade legal, compliance regulatório e relatórios periciais de IA.
- **Quando Recusar:** Aplicações de chat genérico sem necessidade de trilha de auditoria estrita.

## 2. Contrato de Entrada e Saída (TypeScript / Zod)
```typescript
import { z } from "zod";

export const AntiHallucinationSourceProvenanceSha256TrackerInputSchema = z.object({
  sentence: z.string(),
  sourceDocumentUri: z.string().url(),
  rawSourceSnippet: z.string()
}).strict();

export const AntiHallucinationSourceProvenanceSha256TrackerOutputSchema = z.object({
  provenanceHash: z.string().regex(/^[0-9a-f]{64}$/),
  byteOffsetStart: z.number().int().nonnegative(),
  byteOffsetEnd: z.number().int().nonnegative(),
  isAnchored: z.boolean()
}).strict();

export type TAntiHallucinationSourceProvenanceSha256TrackerInput = z.infer<typeof AntiHallucinationSourceProvenanceSha256TrackerInputSchema>;
export type TAntiHallucinationSourceProvenanceSha256TrackerOutput = z.infer<typeof AntiHallucinationSourceProvenanceSha256TrackerOutputSchema>;
```

## 3. Procedimento de Execução & Algoritmo
1. Normaliza o trecho da fonte e calcula digest SHA-256.
2. Localiza as coordenadas exatas de offset dentro do documento canônico.
3. Vincula o hash e URI à sentença em metadados imutáveis.
4. Grava na trilha de auditoria para replicação determinística.

## 4. Guardrails & Invariantes de Segurança
Sentenças sem hash de procedência válido não são promovidas a status auditado.
