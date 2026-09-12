---
name: anti-hallucination-counterfactual-consistency-probe
description: "Sondagem contrafactual que testa se a conclusão de uma resposta se altera deterministicamente quando premissas-chave são invertidas."
domain: anti-hallucination
status: unverified
source_repo: sheenabrantleybfl8f-png/ski@f4f8be29b129502aecb8624940530915f04c380f:.agents/skills/q1-agent-stack/modules/anti-hallucination-counterfactual-consistency-probe/SKILL.md
license: MIT
---

# Anti Hallucination Counterfactual Consistency Probe

Injeta modificação contrafactual controlada no input e verifica se o raciocínio rastreia a causalidade em vez de repetir memória prévia.

## 1. Gatilhos de Ativação & Recusa
- **Quando Usar:** Avaliação de robustez lógica de cadeias de raciocínio complexas.
- **Quando Recusar:** Consultas a fatos estáticos imutáveis da história ou dados de catálogo fechados.

## 2. Contrato de Entrada e Saída (TypeScript / Zod)
```typescript
import { z } from "zod";

export const AntiHallucinationCounterfactualConsistencyProbeInputSchema = z.object({
  basePrompt: z.string(),
  counterfactualPremise: z.string(),
  originalConclusion: z.string()
}).strict();

export const AntiHallucinationCounterfactualConsistencyProbeOutputSchema = z.object({
  probeResult: z.enum(["CAUSALLY_SOUND", "MEMORIZED_LEAK", "INCONSISTENT"]),
  counterfactualResponse: z.string(),
  isRobust: z.boolean()
}).strict();

export type TAntiHallucinationCounterfactualConsistencyProbeInput = z.infer<typeof AntiHallucinationCounterfactualConsistencyProbeInputSchema>;
export type TAntiHallucinationCounterfactualConsistencyProbeOutput = z.infer<typeof AntiHallucinationCounterfactualConsistencyProbeOutputSchema>;
```

## 3. Procedimento de Execução & Algoritmo
1. Gera premissa contrafactual ortogonal ao caso original.
2. Executa inferência com a premissa contrafactual explicitada.
3. Verifica se a nova conclusão reflete a alteração causal da premissa.
4. Se a conclusão original persistir ignorando a premissa, diagnostica memorização cega.

## 4. Guardrails & Invariantes de Segurança
Modelos que não alteram a conclusão perante premissa contrafactual explícita falham no teste de raciocínio causal.
