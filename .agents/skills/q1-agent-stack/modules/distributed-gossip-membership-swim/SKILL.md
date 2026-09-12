---
name: distributed-gossip-membership-swim
description: "Detecção de falhas e disseminação de estado de membership em nós de clusters usando o protocolo SWIM gossip com sondas indiretas."
domain: distributed
status: unverified
source_repo: sheenabrantleybfl8f-png/ski@0496f69a32d5e7500f4ab969569cdf95fbc4e4af:.agents/skills/q1-agent-stack/modules/distributed-gossip-membership-swim/SKILL.md
license: MIT
---

# Distributed Gossip Membership Swim

Protocolo de fofoca epidêmica com ping direto, ping indireto (k nós intermediários) e detecção probabilística rápida.

## 1. Gatilhos de Ativação & Recusa
- **Quando Usar:** Gerenciamento de membros dinâmicos em clusters com dezenas ou centenas de instâncias efêmeras.
- **Quando Recusar:** Topologias ponto-a-ponto com menos de 3 nós ou conexões que exigem latência sub-milissegundo garantida.

## 2. Contrato de Entrada e Saída (TypeScript / Zod)
```typescript
import { z } from "zod";

export const DistributedGossipMembershipSwimInputSchema = z.object({
  targetNodeId: z.string(),
  knownMembers: z.array(z.string()),
  pingTimeoutMs: z.number().int().positive().default(200)
}).strict();

export const DistributedGossipMembershipSwimOutputSchema = z.object({
  nodeStatus: z.enum(["ALIVE", "SUSPECT", "DEAD"]),
  indirectProbesUsed: z.number().int().nonnegative(),
  latencyMs: z.number().nonnegative()
}).strict();

export type TDistributedGossipMembershipSwimInput = z.infer<typeof DistributedGossipMembershipSwimInputSchema>;
export type TDistributedGossipMembershipSwimOutput = z.infer<typeof DistributedGossipMembershipSwimOutputSchema>;
```

## 3. Procedimento de Execução & Algoritmo
1. Dispara ping direto ao nó alvo aguardando até pingTimeoutMs.
2. Se não responder, seleciona k nós aleatórios da lista de membros conhecidos para enviar ping-req indireto.
3. Se nenhum nó indireto confirmar resposta no prazo de graça, transita o alvo para 'SUSPECT'.
4. Após período de suspeita sem refutação, declara o nó 'DEAD' e dissemina fofoca.

## 4. Guardrails & Invariantes de Segurança
Período de suspeita é obrigatório para evitar partição acidental por soluços temporários de rede.
