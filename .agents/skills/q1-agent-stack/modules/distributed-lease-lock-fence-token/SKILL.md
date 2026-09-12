---
name: distributed-lease-lock-fence-token
description: "Bloqueio distribuído baseado em leases temporais auto-expiráveis com tokens de fence monótonos para proteção contra pausas de GC."
domain: distributed
status: unverified
source_repo: kreftamarcio/q1-agent-stack@0496f69a32d5e7500f4ab969569cdf95fbc4e4af:.agents/skills/q1-agent-stack/modules/distributed-lease-lock-fence-token/SKILL.md
license: MIT
---

# Distributed Lease Lock Fence Token

Evita corrupção de dados quando um nó bloqueado sofre pausa de garbage collection e tenta escrever após expiração do lease.

## 1. Gatilhos de Ativação & Recusa
- **Quando Usar:** Sincronização de recursos compartilhados onde apenas uma instância pode ser o mutador primário.
- **Quando Recusar:** Sistemas que toleram escritas concorrentes com reconciliação eventual (CRDTs).

## 2. Contrato de Entrada e Saída (TypeScript / Zod)
```typescript
import { z } from "zod";

export const DistributedLeaseLockFenceTokenInputSchema = z.object({
  resourcePath: z.string(),
  holderId: z.string().uuid(),
  leaseDurationMs: z.number().int().min(1000).default(5000)
}).strict();

export const DistributedLeaseLockFenceTokenOutputSchema = z.object({
  acquired: z.boolean(),
  fenceToken: z.number().int().positive(),
  expiresAt: z.string().datetime()
}).strict();

export type TDistributedLeaseLockFenceTokenInput = z.infer<typeof DistributedLeaseLockFenceTokenInputSchema>;
export type TDistributedLeaseLockFenceTokenOutput = z.infer<typeof DistributedLeaseLockFenceTokenOutputSchema>;
```

## 3. Procedimento de Execução & Algoritmo
1. Tenta adquirir o lock no storage de coordenação atômico com tempo de expiração leaseDurationMs.
2. Se disponível, incrementa contador de fencing monótono e associa ao holderId.
3. O holder inclui o fenceToken em todas as escritas no storage de destino.
4. O storage de destino rejeita qualquer escrita cujo fenceToken seja menor que o maior token já recebido.

## 4. Guardrails & Invariantes de Segurança
O storage de destino DEVE verificar o fencing token e rejeitar tokens regredidos (Split-brain safety).
