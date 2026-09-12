---
name: distributed-heartbeat-phi-accrual
description: "Detector de falhas probabilístico Phi-Accrual adaptativo para cálculo dinâmico de suspeita de falha em redes com latência flutuante."
domain: distributed
status: unverified
source_repo: sheenabrantleybfl8f-png/ski@0496f69a32d5e7500f4ab969569cdf95fbc4e4af:.agents/skills/q1-agent-stack/modules/distributed-heartbeat-phi-accrual/SKILL.md
license: MIT
---

# Distributed Heartbeat Phi Accrual

Em vez de timeout booleano binário, calcula o valor contínuo Phi representando a probabilidade estatística de que o nó falhou.

## 1. Gatilhos de Ativação & Recusa
- **Quando Usar:** Clusters distribuídos em nuvem pública ou ambientes WAN sujeitos a variações imprevisíveis de jitter de rede.
- **Quando Recusar:** Redes de data center dedicadas com switches determinísticos e latência estável abaixo de 1ms.

## 2. Contrato de Entrada e Saída (TypeScript / Zod)
```typescript
import { z } from "zod";

export const DistributedHeartbeatPhiAccrualInputSchema = z.object({
  nodeId: z.string(),
  heartbeatIntervalsMs: z.array(z.number().positive()).min(5),
  timeSinceLastHeartbeatMs: z.number().positive(),
  phiThreshold: z.number().positive().default(8.0)
}).strict();

export const DistributedHeartbeatPhiAccrualOutputSchema = z.object({
  phi: z.number().nonnegative(),
  isSuspect: z.boolean(),
  expectedArrivalMs: z.number().positive()
}).strict();

export type TDistributedHeartbeatPhiAccrualInput = z.infer<typeof DistributedHeartbeatPhiAccrualInputSchema>;
export type TDistributedHeartbeatPhiAccrualOutput = z.infer<typeof DistributedHeartbeatPhiAccrualOutputSchema>;
```

## 3. Procedimento de Execução & Algoritmo
1. Calcula a média e desvio padrão dos intervalos históricos de heartbeat recebidos.
2. Modela a distribuição de probabilidade de chegada usando distribuição normal acumulada.
3. Computa Phi = -log10(P(atraso >= tempoAtual)).
4. Se Phi > phiThreshold (ex: 8.0, indicando 1 chance em 100 milhões), marca o nó como suspeito.

## 4. Guardrails & Invariantes de Segurança
Manter janela móvel dos últimos 1.000 batimentos para adaptação contínua às condições climáticas da rede.
