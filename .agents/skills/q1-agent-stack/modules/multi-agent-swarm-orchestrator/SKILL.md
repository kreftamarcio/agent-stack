---
name: multi-agent-swarm-orchestrator
description: Protocolo mestre para coordenação de enxames de agentes de IA, consenso descentralizado, leilão de tarefas, handoffs com preservação de contexto, sandboxing de segurança e replay de depuração.
category: "AI Agents & LLM Engineering"
---

# Q1 Skill: Multi-Agent Swarm Orchestrator

## 1. Visão Geral
Gerencia a interação colaborativa e distribuída entre múltiplos agentes autônomos especializados (ex: Arquiteto, Implementador, Verificador, Gate de Segurança), garantindo delegação segura e ausência de deadlocks.

## 2. Padrões Operacionais
1. **Consenso e Resolução de Conflitos:**
   - Decisões críticas entre múltiplos agentes exigem votação ponderada ou consenso formal.
   - Detecção e reconciliação automática de divergências de plano antes da execução de código.
2. **Protocolo de Handoff com Preservação de Contexto:**
   - Serialização determinística de estado: a transferência de controle entre Agente A e Agente B transporta memória episódica, objetivos e invariantes invioláveis.
3. **Isolamento em Sandbox:**
   - Todo agente executor roda em ambiente isolado via [`@q1digital/agent-sandbox`](packages/agents/agent-sandbox), com restrições rígidas de rede e disco.
4. **Time-Travel Debugging & Replay:**
   - Todas as decisões intermediárias são registradas para permitir replay idêntico e depuração contrafactual via [`@q1digital/agent-replay`](packages/agents/agent-replay).

## 3. Schema de Comunicação (Zod)
```typescript
import { z } from "zod";

export const AgentHandoffPayloadSchema = z.object({
  sourceAgent: z.string(),
  targetAgent: z.string(),
  taskId: z.string().uuid(),
  contextSnapshot: z.record(z.unknown()),
  constraints: z.array(z.string()),
  delegationDepth: z.number().int().nonnegative().max(4),
  timestamp: z.string().datetime(),
});
```

## 4. Pacotes Monorepo Conectados
- [`@q1digital/swarm-coordinator`](packages/agents/swarm-coordinator)
- [`@q1digital/agent-handoff`](packages/agents/agent-handoff)
- [`@q1digital/agent-replay`](packages/agents/agent-replay)
- [`@q1digital/agent-sandbox`](packages/agents/agent-sandbox)
- [`@q1digital/reflection-engine`](packages/agents/reflection-engine)
- [`@q1digital/agent-memory-index`](packages/agents/agent-memory-index)



## Validação da skill
1. Leilão de tarefas descentralizado atribui subtarefa ao agente com perfil compatível.
2. Handoff com preservação de contexto valida contratos tipados na transição entre agentes.
3. Detecção e isolamento de nós bizantinos impede propagação de falhas no enxame.


## Quando usar (Triggers de Ativação)
- Ative esta skill quando a tarefa envolver orquestração, auditoria ou governança de multi-agent-swarm-orchestrator.
- Utilize em fluxos de execução autônoma onde garantias determinísticas e fail-closed forem obrigatórias.
