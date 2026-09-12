---
name: agents-context-drift-adversarial-detector
description: "Detecção de deriva de contexto e perda de foco em conversações longas através de similaridade semântica."
domain: agents
status: unverified
source_repo: kreftamarcio/q1-agent-stack@6194e521c5cbc26dfbc4534fd4b9df35bb8e1cd3:.agents/skills/q1-agent-stack/modules/agents-context-drift-adversarial-detector/SKILL.md
license: MIT
---

# Agents Context Drift Adversarial Detector

Monitora continuamente a aderência da trajetória atual do agente em relação ao objetivo original estabelecido, calculando distâncias semânticas e alertando quando o agente desviar para subtarefas irrelevantes.

## 1. Gatilhos de Ativação & Recusa
- **Quando Usar:** Investigações abertas de pesquisa, depuração de erros complexos e sessões com múltiplos desvios de assunto.
- **Quando Recusar:** Sessões curtas com instruções simples e fechadas onde a probabilidade de deriva é insignificante.

## 2. Contrato de Entrada e Saída (TypeScript / Zod)
```typescript
import { z } from "zod";

export const AgentsContextDriftAdversarialDetectorInputSchema = z.object({
  initialUserGoal: z.string(),
  recentAgentThoughts: z.array(z.string()),
  driftThresholdScore: z.number().min(0).max(1).default(0.65)
}).strict();

export const AgentsContextDriftAdversarialDetectorOutputSchema = z.object({
  semanticSimilarityScore: z.number().min(0).max(1),
  isDriftDetected: z.boolean(),
  reorientationDirective: z.string().optional()
}).strict();

export type TAgentsContextDriftAdversarialDetectorInput = z.infer<typeof AgentsContextDriftAdversarialDetectorInputSchema>;
export type TAgentsContextDriftAdversarialDetectorOutput = z.infer<typeof AgentsContextDriftAdversarialDetectorOutputSchema>;
```

## 3. Procedimento de Execução & Algoritmo
1. Gera representações vetoriais da meta inicial e das reflexões recentes do agente.
2. Computa a similaridade de cosseno ponderada entre os vetores de objetivo e a trajetória corrente.
3. Compara o escore obtido com o limiar mínimo de aderência ao problema original.
4. Emite mensagem de reenquadramento caso a similaridade indique dispersão para temas tangenciais.

## 4. Guardrails & Invariantes de Segurança
Reenquadrar o agente com lembrete conciso do objetivo principal sem apagar o histórico de trabalho recente.
