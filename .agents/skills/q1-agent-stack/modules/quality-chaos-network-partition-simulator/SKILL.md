---
name: quality-chaos-network-partition-simulator
description: "Injeção controlada de falhas de partição de rede, latência e perda de pacotes em ambientes de teste de integração."
domain: quality
status: unverified
source_repo: sheenabrantleybfl8f-png/ski@01bf1d9429af47e19301926412b9672b1ba8a751:.agents/skills/q1-agent-stack/modules/quality-chaos-network-partition-simulator/SKILL.md
license: MIT
---

# Quality Chaos Network Partition Simulator

Interrompe temporariamente a comunicação entre nós de um cluster distribuído para validar o comportamento de quórum, failover, degradação graciosa e recuperação automática.

## 1. Gatilhos de Ativação & Recusa
- **Quando Usar:** Bancos distribuídos, caches em cluster, serviços com replicação multi-região e mensageria.
- **Quando Recusar:** Aplicações monolíticas com arquitetura centralizada de nó único.

## 2. Contrato de Entrada e Saída (TypeScript / Zod)
```typescript
import { z } from "zod";

export const QualityChaosNetworkPartitionSimulatorInputSchema = z.object({
  targetNodes: z.array(z.string()),
  faultType: z.enum(["LATENCY_INJECTION", "PACKET_LOSS", "COMPLETE_PARTITION"]),
  durationMs: z.number().int().positive()
}).strict();

export const QualityChaosNetworkPartitionSimulatorOutputSchema = z.object({
  clusterPreservedIntegrity: z.boolean(),
  leaderElectionTriggered: z.boolean(),
  dataLossDetected: z.boolean(),
  recoveryTimeMs: z.number().nonnegative()
}).strict();

export type TQualityChaosNetworkPartitionSimulatorInput = z.infer<typeof QualityChaosNetworkPartitionSimulatorInputSchema>;
export type TQualityChaosNetworkPartitionSimulatorOutput = z.infer<typeof QualityChaosNetworkPartitionSimulatorOutputSchema>;
```

## 3. Procedimento de Execução & Algoritmo
1. Estabelece a linha de base de saúde do cluster distribuído.
2. Injeta a falha simulada bloqueando tráfego TCP/UDP entre o nó alvo e o restante do quórum.
3. Dispara requisições simultâneas de leitura e escrita monitorando a consistência dos dados.
4. Remove o bloqueio de rede e afere o tempo decorrido até a reconciliação total dos estados.

## 4. Guardrails & Invariantes de Segurança
Limitar a duração da falha com temporizador automático inviolável evitando partição permanente do cluster.
