---
name: loop-graph-architecture
description: Diretrizes estritas de Loop Architecture, arquitetura orientada a grafos acíclicos dirigidos (DAGs), validação de contratos tipados Zod em tempo de execução e resiliência via circuit breakers determinísticos.
category: "Coding, DevOps & Infra"
---

# Q1 Skill: Loop & Graph Architecture Protocol

## 1. Visão Geral
Este protocolo rege o design, implementação e auditoria de qualquer fluxo de agentes, loops de validação e grafos de computação no **Q1 Agent Stack**. Toda execução deve ser determinística, observável, idempotente e protegida contra ciclos infinitos.

## 2. Invariantes de Arquitetura de Grafos
1. **Contratos Estritos de I/O (Zod/TypeScript):**
   - Cada nó/agente do grafo **DEVE** declarar um schema Zod explícito para entrada (`InputSchema`) e saída (`OutputSchema`).
   - Nenhuma transição de borda (edge) é permitida sem validação em tempo de execução.
2. **Idempotência e Checkpoints:**
   - Cada nó deve aceitar uma `idempotencyKey` única baseada em `sha256(sessionId + nodeId + stepIndex)`.
   - Reexecuções não devem gerar efeitos colaterais duplicados em bancos de dados ou APIs externas.
3. **Resiliência e Circuit Breakers:**
   - Teto estrito de retentativas: `max_attempts <= 3`.
   - Backoff exponencial com jitter para evitar tempestades de chamadas.
   - Detecção formal de ciclos e estados de fallback determinísticos caso o nó falhe.
4. **Isolamento de Efeitos Colaterais:**
   - Nós de planejamento e avaliação são puramente funcionais e sem mutação de estado global.

## 3. Schema de Referência (Zod)
```typescript
import { z } from "zod";

export const GraphNodeSchema = z.object({
  id: z.string().uuid(),
  name: z.string().min(1),
  domain: z.enum(["agents", "rag", "mlops", "distributed", "security", "plugins"]),
  isIdempotent: z.boolean().default(true),
  maxAttempts: z.number().int().min(1).max(3).default(3),
  timeoutMs: z.number().int().positive().default(30000),
  retryBackoffMs: z.number().int().positive().default(1000),
});

export const GraphStateSchema = z.object({
  executionId: z.string().uuid(),
  activeNodeId: z.string(),
  visitedNodes: z.array(z.string()),
  attempts: z.record(z.string(), z.number().int().nonnegative()),
  context: z.record(z.unknown()),
  status: z.enum(["running", "halted", "completed", "failed"]),
});
```

## 4. Integração com o Monorepo
- Pacotes associados: [`@q1digital/task-decomposer`](packages/agents/task-decomposer), [`@q1digital/conversation-state-machine`](packages/agents/conversation-state-machine), [`@q1digital/pipeline-orchestrator`](packages/mlops/pipeline-orchestrator).


## Quando usar (Triggers de Ativação)
- Ative esta skill quando a tarefa envolver orquestração, auditoria ou governança de loop-graph-architecture.
- Utilize em fluxos de execução autônoma onde garantias determinísticas e fail-closed forem obrigatórias.
