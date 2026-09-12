---
name: agents-self-consistency-majority-voter
description: "Geração de múltiplas trilhas de raciocínio paralelas com seleção da resposta de maior consistência interna."
domain: agents
status: unverified
source_repo: kreftamarcio/q1-agent-stack@6194e521c5cbc26dfbc4534fd4b9df35bb8e1cd3:.agents/skills/q1-agent-stack/modules/agents-self-consistency-majority-voter/SKILL.md
license: MIT
---

# Agents Self Consistency Majority Voter

Executa N amostragens da mesma consulta variando a semente estocástica com temperatura moderada, agrupando as respostas finais obtidas e selecionando a conclusão que apresentar a maior concordância entre as trilhas.

## 1. Gatilhos de Ativação & Recusa
- **Quando Usar:** Raciocínio lógico dedutivo, cálculos matemáticos, resolução de quebra-cabeças e verificação de contratos.
- **Quando Recusar:** Tarefas criativas abertas onde respostas divergentes sejam esperadas e bem-vindas.

## 2. Contrato de Entrada e Saída (TypeScript / Zod)
```typescript
import { z } from "zod";

export const AgentsSelfConsistencyMajorityVoterInputSchema = z.object({
  reasoningProblemPrompt: z.string(),
  samplingCount: z.number().int().positive().default(5),
  temperatureSetting: z.number().min(0).max(1).default(0.7)
}).strict();

export const AgentsSelfConsistencyMajorityVoterOutputSchema = z.object({
  selectedConsensusAnswer: z.string(),
  agreementPercentage: z.number().min(0).max(100),
  distinctAnswersCount: z.number().int().positive()
}).strict();

export type TAgentsSelfConsistencyMajorityVoterInput = z.infer<typeof AgentsSelfConsistencyMajorityVoterInputSchema>;
export type TAgentsSelfConsistencyMajorityVoterOutput = z.infer<typeof AgentsSelfConsistencyMajorityVoterOutputSchema>;
```

## 3. Procedimento de Execução & Algoritmo
1. Dispara N chamadas simultâneas de inferência com a temperatura configurada para induzir diversidade controlada.
2. Extrai a resposta final ou o resultado numérico de cada uma das cadeias de raciocínio geradas.
3. Agrupa as respostas idênticas ou semanticamente equivalentes contabilizando as frequências relativas.
4. Seleciona a resposta de maior votação como a saída definitiva e auditada do agente.

## 4. Guardrails & Invariantes de Segurança
Alertar o usuário sobre incerteza caso a maior frequência obtida seja inferior a 50% dos votos totais.
