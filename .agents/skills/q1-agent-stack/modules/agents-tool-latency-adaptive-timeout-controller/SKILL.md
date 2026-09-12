---
name: agents-tool-latency-adaptive-timeout-controller
description: "Ajuste dinâmico de timeouts para ferramentas de rede baseado no histórico do percentil 99 de latência."
domain: agents
status: unverified
source_repo: kreftamarcio/q1-agent-stack@6194e521c5cbc26dfbc4534fd4b9df35bb8e1cd3:.agents/skills/q1-agent-stack/modules/agents-tool-latency-adaptive-timeout-controller/SKILL.md
license: MIT
---

# Agents Tool Latency Adaptive Timeout Controller

Calcula e atualiza os limites de tempo de espera para invocações de ferramentas e chamadas de rede com base no histórico recente de tempos de resposta, evitando abortos prematuros em momentos de lentidão temporária da rede.

## 1. Gatilhos de Ativação & Recusa
- **Quando Usar:** Agentes que interagem com múltiplos serviços externos de latência variável e suscetíveis a oscilações.
- **Quando Recusar:** Sistemas com limites de tempo contratuais rígidos e imutáveis definidos por políticas regulatórias.

## 2. Contrato de Entrada e Saída (TypeScript / Zod)
```typescript
import { z } from "zod";

export const AgentsToolLatencyAdaptiveTimeoutControllerInputSchema = z.object({
  toolIdentifier: z.string(),
  recentLatencySamplesMs: z.array(z.number().positive()),
  safetyMarginMultiplier: z.number().positive().default(1.5)
}).strict();

export const AgentsToolLatencyAdaptiveTimeoutControllerOutputSchema = z.object({
  recommendedTimeoutMs: z.number().int().positive(),
  p99LatencyMeasuredMs: z.number().positive(),
  isAdaptiveOverrideActive: z.boolean()
}).strict();

export type TAgentsToolLatencyAdaptiveTimeoutControllerInput = z.infer<typeof AgentsToolLatencyAdaptiveTimeoutControllerInputSchema>;
export type TAgentsToolLatencyAdaptiveTimeoutControllerOutput = z.infer<typeof AgentsToolLatencyAdaptiveTimeoutControllerOutputSchema>;
```

## 3. Procedimento de Execução & Algoritmo
1. Coleta as medições recentes de latência da ferramenta ordenando os valores em escala crescente.
2. Calcula o percentil 99 descartando eventuais anomalias extremas causadas por falhas comprovadas.
3. Aplica o fator de margem de segurança sobre o percentil 99 estabelecendo o novo timeout adaptativo.
4. Atualiza o agente executor com o limite calculado respeitando o teto máximo absoluto configurado.

## 4. Guardrails & Invariantes de Segurança
Nunca permitir que o timeout adaptativo ultrapasse o teto superior de 30 segundos sem aprovação prévia.
