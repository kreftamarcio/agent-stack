---
name: distributed-split-brain-resolver
description: "Detecção e isolamento de nós em cenários de partições de rede com exigência de quórum estrito e auto-isolamento (fencing/fencing-off)."
domain: distributed
status: unverified
source_repo: sheenabrantleybfl8f-png/ski@0496f69a32d5e7500f4ab969569cdf95fbc4e4af:.agents/skills/q1-agent-stack/modules/distributed-split-brain-resolver/SKILL.md
license: MIT
---

# Distributed Split Brain Resolver

Evita que dois sub-clusters separados por falha de rede continuem aceitando escritas conflitantes concorrentemente.

## 1. Gatilhos de Ativação & Recusa
- **Quando Usar:** Topologias distribuídas de alta criticidade sujeitas a partições assimétricas de comunicação.
- **Quando Recusar:** Sistemas deliberadamente projetados para disponibilidade irrestrita sob consistência eventual (AP no teorema CAP).

## 2. Contrato de Entrada e Saída (TypeScript / Zod)
```typescript
import { z } from "zod";

export const DistributedSplitBrainResolverInputSchema = z.object({
  totalClusterNodes: z.number().int().min(3),
  visibleNodesCount: z.number().int().positive(),
  isLeaderNode: z.boolean()
}).strict();

export const DistributedSplitBrainResolverOutputSchema = z.object({
  hasQuorum: z.boolean(),
  action: z.enum(["OPERATE_NORMAL", "STEP_DOWN_LEADER", "ISOLATE_SELF"]),
  activeQuorumThreshold: z.number().int().positive()
}).strict();

export type TDistributedSplitBrainResolverInput = z.infer<typeof DistributedSplitBrainResolverInputSchema>;
export type TDistributedSplitBrainResolverOutput = z.infer<typeof DistributedSplitBrainResolverOutputSchema>;
```

## 3. Procedimento de Execução & Algoritmo
1. Calcula o quórum mínimo obrigatório: quorum = floor(totalClusterNodes / 2) + 1.
2. Conta os nós que respondem ativamente às sondas de pulso.
3. Se visibleNodesCount < quorum, o sub-cluster perdeu a maioria.
4. Se for o líder nessa partição minoritária, abdica da liderança (STEP_DOWN_LEADER) e recusa todas as escritas.
5. Se for nó comum em partição minoritária, transita para modo read-only estrito ou isola-se.

## 4. Guardrails & Invariantes de Segurança
Partição minoritária JAMAIS pode eleger um líder ou comitar mutações de estado.
