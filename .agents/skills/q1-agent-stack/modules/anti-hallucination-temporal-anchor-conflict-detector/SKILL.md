---
name: anti-hallucination-temporal-anchor-conflict-detector
description: "Detector de anacronismos e conflitos temporais entre a data de corte das fontes e fatos temporalmente sensíveis."
domain: anti-hallucination
status: unverified
source_repo: kreftamarcio/q1-agent-stack@f4f8be29b129502aecb8624940530915f04c380f:.agents/skills/q1-agent-stack/modules/anti-hallucination-temporal-anchor-conflict-detector/SKILL.md
license: MIT
---

# Anti Hallucination Temporal Anchor Conflict Detector

Mapeia menções temporais (datas, anos, mandatos, versões de software) e valida sua coerência com a linha temporal das fontes.

## 1. Gatilhos de Ativação & Recusa
- **Quando Usar:** Respostas sobre cargos públicos, lideranças corporativas, status de lançamentos de produtos e eventos correntes.
- **Quando Recusar:** Teoremas matemáticos ou fatos científicos atemporais imutáveis.

## 2. Contrato de Entrada e Saída (TypeScript / Zod)
```typescript
import { z } from "zod";

export const AntiHallucinationTemporalAnchorConflictDetectorInputSchema = z.object({
  claimText: z.string(),
  sourceTimestamp: z.string().regex(/^\d{4}-\d{2}-\d{2}/),
  currentReferenceDate: z.string().regex(/^\d{4}-\d{2}-\d{2}/)
}).strict();

export const AntiHallucinationTemporalAnchorConflictDetectorOutputSchema = z.object({
  hasTemporalConflict: z.boolean(),
  detectedEntities: z.array(z.string()),
  conflictType: z.enum(["NONE", "OUTDATED_SOURCE", "FUTURE_SPECULATION", "ANACHRONISM"])
}).strict();

export type TAntiHallucinationTemporalAnchorConflictDetectorInput = z.infer<typeof AntiHallucinationTemporalAnchorConflictDetectorInputSchema>;
export type TAntiHallucinationTemporalAnchorConflictDetectorOutput = z.infer<typeof AntiHallucinationTemporalAnchorConflictDetectorOutputSchema>;
```

## 3. Procedimento de Execução & Algoritmo
1. Extrai expressões temporais e entidades sujeitas a mudança periódica.
2. Cruza a linha temporal declarada no claim com a data de validade da fonte.
3. Sinaliza se o claim projeta como atual um fato com validade histórica expirada.
4. Emite alerta de anacronismo.

## 4. Guardrails & Invariantes de Segurança
Afirmações sobre fatos voláteis sem especificação de data de referência são bloqueadas.
