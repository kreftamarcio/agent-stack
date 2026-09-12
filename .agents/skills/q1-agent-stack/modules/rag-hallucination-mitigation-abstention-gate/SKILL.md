---
name: rag-hallucination-mitigation-abstention-gate
description: "Portão de abstenção determinístico que força recusa fail-closed quando os escores de similaridade caem abaixo do piso."
domain: rag
status: unverified
source_repo: kreftamarcio/q1-agent-stack@c26ff92058c4914ea9596df541685357a924a98d:.agents/skills/q1-agent-stack/modules/rag-hallucination-mitigation-abstention-gate/SKILL.md
license: MIT
---

# Rag Hallucination Mitigation Abstention Gate

Compara os escores de similaridade de todas as passagens recuperadas contra um limiar rígido de segurança; se todas forem fracas, comanda abstenção imediata.

## 1. Gatilhos de Ativação & Recusa
- **Quando Usar:** Sistemas de resposta a perguntas em produção protegendo contra invenção de respostas perante lacunas da base.
- **Quando Recusar:** Tarefas abertas de exploração criativa onde a base de conhecimento é opcional.

## 2. Contrato de Entrada e Saída (TypeScript / Zod)
```typescript
import { z } from "zod";

export const RagHallucinationMitigationAbstentionGateInputSchema = z.object({
  topPassageScores: z.array(z.number().min(0).max(1)),
  minimumStrictThreshold: z.number().min(0.5).max(0.9).default(0.72)
}).strict();

export const RagHallucinationMitigationAbstentionGateOutputSchema = z.object({
  shouldAbstain: z.boolean(),
  maxObservedScore: z.number().min(0).max(1),
  abstentionResponse: z.string().optional(),
  safetyGatePassed: z.boolean()
}).strict();

export type TRagHallucinationMitigationAbstentionGateInput = z.infer<typeof RagHallucinationMitigationAbstentionGateInputSchema>;
export type TRagHallucinationMitigationAbstentionGateOutput = z.infer<typeof RagHallucinationMitigationAbstentionGateOutputSchema>;
```

## 3. Procedimento de Execução & Algoritmo
1. Identifica a maior pontuação de similaridade presente no conjunto de passagens recuperadas.
2. Se maxScore < minimumStrictThreshold, declara insuficiência total de evidências na base de conhecimento.
3. Aciona o portão de abstenção comutando shouldAbstain = true e fornecendo mensagem padrão de recusa elegante.
4. Se maxScore >= minimumStrictThreshold, autoriza o encaminhamento do contexto ao gerador.

## 4. Guardrails & Invariantes de Segurança
Nunca relaxar o threshold mínimo em tempo de execução sem aprovação formal de governança de produto.
