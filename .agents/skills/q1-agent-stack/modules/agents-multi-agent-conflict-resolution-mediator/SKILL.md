---
name: agents-multi-agent-conflict-resolution-mediator
description: "Mediação de divergências entre conclusões de agentes concorrentes aplicando matriz formal de autoridade."
domain: agents
status: unverified
source_repo: kreftamarcio/q1-agent-stack@6194e521c5cbc26dfbc4534fd4b9df35bb8e1cd3:.agents/skills/q1-agent-stack/modules/agents-multi-agent-conflict-resolution-mediator/SKILL.md
license: MIT
---

# Agents Multi Agent Conflict Resolution Mediator

Atua como árbitro imparcial quando dois ou mais agentes apresentam recomendações conflitantes sobre o mesmo problema, avaliando as evidências apresentadas por cada lado e decidindo com base em precedência de papéis.

## 1. Gatilhos de Ativação & Recusa
- **Quando Usar:** Equipes com papéis de controle opostos (ex: desenvolvedor querendo agilidade vs auditor exigindo rigor).
- **Quando Recusar:** Agentes que trabalham em domínios isolados e sem sobreposição de escopo ou autoridade.

## 2. Contrato de Entrada e Saída (TypeScript / Zod)
```typescript
import { z } from "zod";

export const AgentsMultiAgentConflictResolutionMediatorInputSchema = z.object({
  conflictingArguments: z.array(z.object({ agentRole: z.string(), proposal: z.string(), evidenceList: z.array(z.string()) })),
  authorityPrecedenceOrder: z.array(z.string())
}).strict();

export const AgentsMultiAgentConflictResolutionMediatorOutputSchema = z.object({
  mediatedResolution: z.string(),
  winningAgentRole: z.string(),
  resolutionRationale: z.string()
}).strict();

export type TAgentsMultiAgentConflictResolutionMediatorInput = z.infer<typeof AgentsMultiAgentConflictResolutionMediatorInputSchema>;
export type TAgentsMultiAgentConflictResolutionMediatorOutput = z.infer<typeof AgentsMultiAgentConflictResolutionMediatorOutputSchema>;
```

## 3. Procedimento de Execução & Algoritmo
1. Analisa as propostas divergentes identificando os pontos exatos de conflito técnico ou operacional.
2. Examina a solidez das evidências e dos dados empíricos apresentados por cada um dos agentes.
3. Consulta a matriz de precedência de autoridade estabelecida para a área técnica do problema.
4. Emite a resolução final e fundamentada instruindo todos os agentes a adotarem a decisão canônica.

## 4. Guardrails & Invariantes de Segurança
Em impasses que envolvam riscos de segurança ou conformidade, o papel de segurança tem precedência obrigatória.
