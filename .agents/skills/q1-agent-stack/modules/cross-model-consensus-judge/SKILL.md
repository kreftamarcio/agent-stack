---
name: cross-model-consensus-judge
description: Multi-model calibrated jury (Opus 5 / Fable 5.1 / Astra 6 synthesis) using Elo-ranked confidence scoring and pairwise debate arbiter to eliminate single-model hallucinations.
category: "AI Agents & LLM Engineering"
---

# Q1 Frontier Skill: Cross-Model Consensus Judge

## 1. Visão Geral
A skill **Cross-Model Consensus Judge** atua como um tribunal de deliberação multi-agente calibrado. Nenhuma decisão de alto risco (deploy de produção, alteração de contratos jurídicos da Q1 Law, triagens médicas da Q1 Clinic) depende de um único modelo proprietário. O sistema submete o artefato a uma arbitragem de consenso entre personas calibradas (inspiradas nas forças de Opus 5, Claude Fable 5.1 e GPT-6 Astra), alcançando confiabilidade estatística e determinismo formal.

## 2. Invariantes de Arbitragem
1. **Debate Dialético Cego:**
   - As soluções são submetidas anonimizadas para os avaliadores, prevenindo viés de marca/arquitetura.
2. **Critério de Maioria Qualificada:**
   - Aprovação de release requer concordância mínima de 80% (`consensusThreshold >= 0.8`).
3. **Detecção e Veto de Alucinações:**
   - Se qualquer árbitro apontar uma contradição com o código-fonte real comprovada por linha/arquivo, a proposição é sumariamente vetada.
4. **Resiliência e Registro:**
   - O veredito gera um laudo de consenso com hash imutável gravado no `AuditTrace`.

## 3. Contratos de I/O (TypeScript / Zod)
```typescript
import { z } from "zod";

export const ModelDeliberationInputSchema = z.object({
  caseId: z.string().uuid(),
  proposalSummary: z.string().min(20),
  artifactDiff: z.string(),
  riskTier: z.enum(["low", "medium", "high", "mission_critical"]),
});

export const ConsensusVerdictSchema = z.object({
  caseId: z.string().uuid(),
  unanimous: z.boolean(),
  consensusScore: z.number().min(0).max(1),
  verdict: z.enum(["APPROVED", "REVISE", "VETOED"]),
  dissentingOpinions: z.array(z.string()),
  signedConsensusHash: z.string().length(64),
});
```

## 4. Triggers de Ativação & Roteamento Específico
- **Gatilho de Ativação:** Mudanças em regras de firewall, aprovação de MRs para a `main`, diagnósticos clínicos e pareceres de conformidade.
- **Roteamento:** Invocado pelo `SemanticRouter` na fase de gate final (`auditor` / `compliance_gate`).

## Validação da skill
1. Consenso unânime entre modelos gera veredicto aprovado e registrado.
2. Divergência entre modelos aciona árbitro de debate par a par com mitigação de viés.
3. Ponderação de confiança ranqueada por Elo elimina alucinações de modelo único.
