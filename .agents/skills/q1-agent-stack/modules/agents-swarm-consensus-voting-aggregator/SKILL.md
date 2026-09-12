---
name: agents-swarm-consensus-voting-aggregator
description: "Agregação de votos de múltiplos modelos em decisões críticas aplicando consenso majoritário ponderado."
domain: agents
status: unverified
source_repo: kreftamarcio/q1-agent-stack@6194e521c5cbc26dfbc4534fd4b9df35bb8e1cd3:.agents/skills/q1-agent-stack/modules/agents-swarm-consensus-voting-aggregator/SKILL.md
license: MIT
---

# Agents Swarm Consensus Voting Aggregator

Submete o mesmo problema a múltiplos agentes ou modelos com pesos de voto diferenciados, compilando os pareceres individuais e determinando o resultado final com base em regras de quórum formal para minimizar alucinações individuais.

## 1. Gatilhos de Ativação & Recusa
- **Quando Usar:** Avaliação de segurança de código, diagnóstico de falhas graves e decisões arquiteturais de grande impacto.
- **Quando Recusar:** Decisões simples e de baixo risco onde a latência de múltiplos modelos seja injustificável.

## 2. Contrato de Entrada e Saída (TypeScript / Zod)
```typescript
import { z } from "zod";

export const AgentsSwarmConsensusVotingAggregatorInputSchema = z.object({
  votingAgents: z.array(z.object({ agentId: z.string(), vote: z.string(), weight: z.number().positive() })),
  requiredConsensusThresholdPercent: z.number().min(50).max(100).default(66)
}).strict();

export const AgentsSwarmConsensusVotingAggregatorOutputSchema = z.object({
  winningDecision: z.string(),
  consensusReachedPercent: z.number().min(0).max(100),
  isQuorumSatisfied: z.boolean()
}).strict();

export type TAgentsSwarmConsensusVotingAggregatorInput = z.infer<typeof AgentsSwarmConsensusVotingAggregatorInputSchema>;
export type TAgentsSwarmConsensusVotingAggregatorOutput = z.infer<typeof AgentsSwarmConsensusVotingAggregatorOutputSchema>;
```

## 3. Procedimento de Execução & Algoritmo
1. Coleta os votos individuais e os pareceres técnicos de cada agente participante do enxame.
2. Multiplica a escolha de cada participante pelo respectivo peso de confiança atribuído.
3. Soma as pontuações de cada opção calculando o percentual de concordância alcançado.
4. Emite a decisão vencedora caso o patamar de consenso seja atingido ou aciona escalada humana.

## 4. Guardrails & Invariantes de Segurança
Registrar em log os votos divergentes minoritários para auditoria posterior de discordâncias técnicas.
