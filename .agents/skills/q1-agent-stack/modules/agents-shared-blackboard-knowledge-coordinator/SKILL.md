---
name: agents-shared-blackboard-knowledge-coordinator
description: "Coordenação de conhecimento compartilhado (padrão Blackboard) entre múltiplos agentes colaborativos."
domain: agents
status: unverified
source_repo: kreftamarcio/q1-agent-stack@6194e521c5cbc26dfbc4534fd4b9df35bb8e1cd3:.agents/skills/q1-agent-stack/modules/agents-shared-blackboard-knowledge-coordinator/SKILL.md
license: MIT
---

# Agents Shared Blackboard Knowledge Coordinator

Implementa um quadro negro centralizado onde agentes especialistas lêem o estado do problema, publicam hipóteses e complementam soluções parciais sem acoplamento direto entre as instâncias dos agentes.

## 1. Gatilhos de Ativação & Recusa
- **Quando Usar:** Resolução de desafios multidisciplinares como diagnóstico complexo, arquitetura de sistemas e auditoria corporativa.
- **Quando Recusar:** Fluxos estritamente sequenciais onde a saída de um agente seja consumida diretamente pelo próximo.

## 2. Contrato de Entrada e Saída (TypeScript / Zod)
```typescript
import { z } from "zod";

export const AgentsSharedBlackboardKnowledgeCoordinatorInputSchema = z.object({
  blackboardNamespace: z.string(),
  factKey: z.string(),
  factValue: z.record(z.unknown()),
  authorAgentRole: z.string()
}).strict();

export const AgentsSharedBlackboardKnowledgeCoordinatorOutputSchema = z.object({
  entryRegistered: z.boolean(),
  blackboardVersion: z.number().int().positive(),
  activeHypothesesCount: z.number().int().positive()
}).strict();

export type TAgentsSharedBlackboardKnowledgeCoordinatorInput = z.infer<typeof AgentsSharedBlackboardKnowledgeCoordinatorInputSchema>;
export type TAgentsSharedBlackboardKnowledgeCoordinatorOutput = z.infer<typeof AgentsSharedBlackboardKnowledgeCoordinatorOutputSchema>;
```

## 3. Procedimento de Execução & Algoritmo
1. Registra a nova afirmação ou hipótese no quadro negro associando o autor e a evidência de suporte.
2. Atualiza o número de versão do quadro e notifica os agentes assinantes inscritos no tópico de interesse.
3. Resolve conflitos entre afirmações concorrentes aplicando regras de precedência baseadas em evidências.
4. Consolida a solução final quando os critérios de convergência do problema forem integralmente satisfeitos.

## 4. Guardrails & Invariantes de Segurança
Exigir assinatura de procedência e evidência associada para qualquer fato inserido no quadro compartilhado.
