---
name: integration-distributed-circuit-breaker-state-machine
description: "Máquina de estados distribuída de disjuntor com transições CLOSED, OPEN e HALF_OPEN para isolamento de falhas em cascata."
domain: integration
status: unverified
source_repo: kreftamarcio/q1-agent-stack@d2a5c2ad5635787568f419a5eac0d6ddc1995f2b:.agents/skills/q1-agent-stack/modules/integration-distributed-circuit-breaker-state-machine/SKILL.md
license: MIT
---

# Integration Distributed Circuit Breaker State Machine

Implementa o padrão Circuit Breaker distribuído com contadores de falhas por janela deslizante, acionando o estado aberto quando a taxa de erro ultrapassa o teto tolerável e permitindo requisições de teste no estado meio-aberto.

## 1. Gatilhos de Ativação & Recusa
- **Quando Usar:** Chamadas de rede síncronas para serviços externos com histórico de instabilidade ou APIs de terceiros.
- **Quando Recusar:** Operações locais puras ou rotinas assíncronas baseadas em filas com retentativa nativa.

## 2. Contrato de Entrada e Saída (TypeScript / Zod)
```typescript
import { z } from "zod";

export const IntegrationDistributedCircuitBreakerStateMachineInputSchema = z.object({
  serviceIdentifier: z.string(),
  failureThresholdPercent: z.number().min(1).max(100).default(50),
  cooldownPeriodMs: z.number().int().positive().default(10000),
  consecutiveFailures: z.number().int().nonnegative(),
  lastFailureTimestamp: z.number().int().optional()
}).strict();

export const IntegrationDistributedCircuitBreakerStateMachineOutputSchema = z.object({
  state: z.enum(['CLOSED', 'OPEN', 'HALF_OPEN']),
  allowExecution: z.boolean(),
  resetTimeoutRemainingMs: z.number().int().nonnegative()
}).strict();

export type TIntegrationDistributedCircuitBreakerStateMachineInput = z.infer<typeof IntegrationDistributedCircuitBreakerStateMachineInputSchema>;
export type TIntegrationDistributedCircuitBreakerStateMachineOutput = z.infer<typeof IntegrationDistributedCircuitBreakerStateMachineOutputSchema>;
```

## 3. Procedimento de Execução & Algoritmo
1. Avalia o estado corrente do circuito e o tempo decorrido desde a última falha registrada.
2. Se o circuito estiver OPEN e o tempo de resfriamento expirou, transiciona para HALF_OPEN permitindo tráfego canário.
3. Se as falhas consecutivas ultrapassarem o limiar configurado, comuta imediatamente para OPEN rejeitando requisições.
4. Retorna decisão de execução com métricas de tempo restante para tentativa de recuperação.

## 4. Guardrails & Invariantes de Segurança
Definir fallback estático determinístico quando o circuito estiver em estado OPEN para evitar erros 500 para os clientes.
