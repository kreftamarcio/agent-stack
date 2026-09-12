---
name: anti-hallucination-claim-invalidation-rollback-manager
description: "Gerenciador de rollback em grafos de raciocínio encadeado quando um nó intermediário é refutado por nova evidência."
domain: anti-hallucination
status: unverified
source_repo: sheenabrantleybfl8f-png/ski@f4f8be29b129502aecb8624940530915f04c380f:.agents/skills/q1-agent-stack/modules/anti-hallucination-claim-invalidation-rollback-manager/SKILL.md
license: MIT
---

# Anti Hallucination Claim Invalidation Rollback Manager

Rastreia a árvore de dependência de claims e invalida em cascata todas as conclusões derivadas de uma premissa refutada.

## 1. Gatilhos de Ativação & Recusa
- **Quando Usar:** Sistemas de investigação, pesquisa adaptativa e agentes autônomos de longa duração.
- **Quando Recusar:** Processamentos pontuais em lote sem persistência de árvore de estado.

## 2. Contrato de Entrada e Saída (TypeScript / Zod)
```typescript
import { z } from "zod";

export const AntiHallucinationClaimInvalidationRollbackManagerInputSchema = z.object({
  invalidatedClaimId: z.string(),
  dependencyGraph: z.record(z.array(z.string()))
}).strict();

export const AntiHallucinationClaimInvalidationRollbackManagerOutputSchema = z.object({
  cascadedInvalidatedIds: z.array(z.string()),
  remainingValidClaims: z.array(z.string()),
  graphConsistencyRestored: z.boolean()
}).strict();

export type TAntiHallucinationClaimInvalidationRollbackManagerInput = z.infer<typeof AntiHallucinationClaimInvalidationRollbackManagerInputSchema>;
export type TAntiHallucinationClaimInvalidationRollbackManagerOutput = z.infer<typeof AntiHallucinationClaimInvalidationRollbackManagerOutputSchema>;
```

## 3. Procedimento de Execução & Algoritmo
1. Identifica o nó de claim que foi refutado ou desmentido por nova evidência.
2. Executa travessia topológica downstream em busca de todos os nós dependentes.
3. Marca todos os nós afetados como invalidados por quebra de premissa.
4. Limpa as conclusões corrompidas e reconstrói o estado consistente do grafo.

## 4. Guardrails & Invariantes de Segurança
Nenhum nó derivado de premissa refutada pode permanecer com status ativo ou aprovado.
