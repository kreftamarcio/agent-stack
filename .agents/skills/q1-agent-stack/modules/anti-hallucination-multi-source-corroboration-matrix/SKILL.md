---
name: anti-hallucination-multi-source-corroboration-matrix
description: "Matriz de corroboração multi-fonte que exige concordância de pelo menos duas fontes independentes para afirmações de alto risco."
domain: anti-hallucination
status: unverified
source_repo: kreftamarcio/q1-agent-stack@f4f8be29b129502aecb8624940530915f04c380f:.agents/skills/q1-agent-stack/modules/anti-hallucination-multi-source-corroboration-matrix/SKILL.md
license: MIT
---

# Anti Hallucination Multi Source Corroboration Matrix

Valida se uma alegação crítica possui respaldo em múltiplas origens distintas sem relação de dependência mútua entre elas.

## 1. Gatilhos de Ativação & Recusa
- **Quando Usar:** Jornalismo investigativo, apuração de inteligência competitiva e compliance de fornecedores.
- **Quando Recusar:** Fontes proprietárias exclusivas onde existe apenas um detentor canônico dos dados.

## 2. Contrato de Entrada e Saída (TypeScript / Zod)
```typescript
import { z } from "zod";

export const AntiHallucinationMultiSourceCorroborationMatrixInputSchema = z.object({
  claimText: z.string(),
  sources: z.array(z.object({
    sourceId: z.string(),
    publisher: z.string(),
    snippet: z.string()
  })).min(2)
}).strict();

export const AntiHallucinationMultiSourceCorroborationMatrixOutputSchema = z.object({
  corroborationStatus: z.enum(["CORROBORATED", "SINGLE_SOURCE", "CONFLICTING", "UNSUPPORTED"]),
  independentSourcesCount: z.number().int().nonnegative(),
  isHighRiskApproved: z.boolean()
}).strict();

export type TAntiHallucinationMultiSourceCorroborationMatrixInput = z.infer<typeof AntiHallucinationMultiSourceCorroborationMatrixInputSchema>;
export type TAntiHallucinationMultiSourceCorroborationMatrixOutput = z.infer<typeof AntiHallucinationMultiSourceCorroborationMatrixOutputSchema>;
```

## 3. Procedimento de Execução & Algoritmo
1. Verifica se as fontes apresentadas são independentes (diferentes organizações e domínios).
2. Avalia se cada fonte fornece sustentação lógica para o claim.
3. Se houver pelo menos duas fontes independentes em acordo, atesta CORROBORATED.
4. Se houver apenas uma, sinaliza restrição de dependência de fonte única.

## 4. Guardrails & Invariantes de Segurança
Alegações de alto risco com fonte única não podem ser promovidas para relatórios executivos sem ressalva destacada.
