---
name: distributed-geo-replication-conflict-lww
description: "Replicação multi-região ativo-ativo com resolução de conflitos determinística baseada em Last-Write-Wins ponderado por relógio híbrido lógico (HLC)."
domain: distributed
status: unverified
source_repo: kreftamarcio/q1-agent-stack@0496f69a32d5e7500f4ab969569cdf95fbc4e4af:.agents/skills/q1-agent-stack/modules/distributed-geo-replication-conflict-lww/SKILL.md
license: MIT
---

# Distributed Geo Replication Conflict Lww

Sincroniza escritas concorrentes entre data centers geograficamente dispersos garantindo convergência de réplicas.

## 1. Gatilhos de Ativação & Recusa
- **Quando Usar:** Sistemas globais que necessitam de baixa latência de escrita em múltiplas regiões geográficas simultaneamente.
- **Quando Recusar:** Sistemas que exigem semântica de incremento atômico cumulativo (usar CRDTs).

## 2. Contrato de Entrada e Saída (TypeScript / Zod)
```typescript
import { z } from "zod";

export const DistributedGeoReplicationConflictLwwInputSchema = z.object({
  key: z.string(),
  localHlcTimestamp: z.string(),
  incomingHlcTimestamp: z.string(),
  localValue: z.string(),
  incomingValue: z.string()
}).strict();

export const DistributedGeoReplicationConflictLwwOutputSchema = z.object({
  winner: z.enum(["LOCAL", "INCOMING"]),
  adoptedValue: z.string(),
  conflictDetected: z.boolean()
}).strict();

export type TDistributedGeoReplicationConflictLwwInput = z.infer<typeof DistributedGeoReplicationConflictLwwInputSchema>;
export type TDistributedGeoReplicationConflictLwwOutput = z.infer<typeof DistributedGeoReplicationConflictLwwOutputSchema>;
```

## 3. Procedimento de Execução & Algoritmo
1. Extrai o componente físico e lógico do Hybrid Logical Clock (HLC) de ambas as versões.
2. Compara primeiro o timestamp físico HLC.
3. Se forem idênticos, compara o contador lógico sequencial.
4. Em caso de empate absoluto, utiliza o identificador do nó (NodeId) como critério de desempate determinístico.
5. O registro vencedor substitui o perdedor em todas as réplicas convergindo o estado global.

## 4. Guardrails & Invariantes de Segurança
Relógios híbridos devem limitar o desvio físico (clock drift) a um teto máximo rígido (ex: 250ms).
