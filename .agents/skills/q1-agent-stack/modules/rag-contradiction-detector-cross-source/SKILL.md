---
name: rag-contradiction-detector-cross-source
description: "Identificação automatizada de contradições factuais entre trechos recuperados de múltiplos fornecedores."
domain: rag
status: unverified
source_repo: kreftamarcio/q1-agent-stack@c26ff92058c4914ea9596df541685357a924a98d:.agents/skills/q1-agent-stack/modules/rag-contradiction-detector-cross-source/SKILL.md
license: MIT
---

# Rag Contradiction Detector Cross Source

Analisa pares de passagens recuperadas sobre a mesma entidade identificando asserções logicamente incompatíveis antes da geração da resposta final.

## 1. Gatilhos de Ativação & Recusa
- **Quando Usar:** Bases de conhecimento multi-fonte onde fontes externas e internas podem ter dados divergentes.
- **Quando Recusar:** Bases de código de fonte única onde o repositório é a autoridade canônica incontestável.

## 2. Contrato de Entrada e Saída (TypeScript / Zod)
```typescript
import { z } from "zod";

export const RagContradictionDetectorCrossSourceInputSchema = z.object({
  passagePair: z.array(z.object({
    passageId: z.string(),
    text: z.string(),
    sourceDomain: z.string()
  })).length(2)
}).strict();

export const RagContradictionDetectorCrossSourceOutputSchema = z.object({
  hasContradiction: z.boolean(),
  conflictingStatement: z.string().optional(),
  higherAuthorityPassageId: z.string().optional(),
  resolutionNote: z.string()
}).strict();

export type TRagContradictionDetectorCrossSourceInput = z.infer<typeof RagContradictionDetectorCrossSourceInputSchema>;
export type TRagContradictionDetectorCrossSourceOutput = z.infer<typeof RagContradictionDetectorCrossSourceOutputSchema>;
```

## 3. Procedimento de Execução & Algoritmo
1. Extrai proposições relacionais de ambas as passagens para a entidade em comum.
2. Aplica modelo NLI (Natural Language Inference) verificando se a relação entre as sentenças é de 'contradiction'.
3. Se houver contradição, consulta a tabela de autoridade de domínios priorizando fontes primárias verificadas.
4. Marca a divergência no contexto e alerta o modelo para expor a discordância com transparência ao usuário.

## 4. Guardrails & Invariantes de Segurança
Proibido silenciar contradições relevantes assumindo arbitrariamente uma das fontes sem justificativa documental.
