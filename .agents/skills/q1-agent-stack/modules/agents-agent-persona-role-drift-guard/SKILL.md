---
name: agents-agent-persona-role-drift-guard
description: "Monitoramento contínuo de conformidade com a persona atribuída evitando desvios comportamentais ou de tom."
domain: agents
status: unverified
source_repo: kreftamarcio/q1-agent-stack@6194e521c5cbc26dfbc4534fd4b9df35bb8e1cd3:.agents/skills/q1-agent-stack/modules/agents-agent-persona-role-drift-guard/SKILL.md
license: MIT
---

# Agents Agent Persona Role Drift Guard

Avalia o tom, o nível de formalidade e a postura técnica das mensagens geradas pelo agente, garantindo que a resposta permaneça rigorosamente alinhada ao papel definido (ex: auditor implacável, engenheiro sênior, assistente conciso).

## 1. Gatilhos de Ativação & Recusa
- **Quando Usar:** Agentes especializados com personas corporativas rígidas ou interfaces de atendimento regulamentadas.
- **Quando Recusar:** Ambientes de desenvolvimento informal ou sessões sem definição estrita de persona.

## 2. Contrato de Entrada e Saída (TypeScript / Zod)
```typescript
import { z } from "zod";

export const AgentsAgentPersonaRoleDriftGuardInputSchema = z.object({
  assignedPersonaDefinition: z.string(),
  generatedResponseText: z.string(),
  requiredToneAttributes: z.array(z.string())
}).strict();

export const AgentsAgentPersonaRoleDriftGuardOutputSchema = z.object({
  isPersonaCompliant: z.boolean(),
  detectedToneDeviation: z.string().optional(),
  refactoredTextRecommendation: z.string().optional()
}).strict();

export type TAgentsAgentPersonaRoleDriftGuardInput = z.infer<typeof AgentsAgentPersonaRoleDriftGuardInputSchema>;
export type TAgentsAgentPersonaRoleDriftGuardOutput = z.infer<typeof AgentsAgentPersonaRoleDriftGuardOutputSchema>;
```

## 3. Procedimento de Execução & Algoritmo
1. Analisa as características estilísticas da resposta gerada pelo modelo (verbosidade, formalidade, concisão).
2. Compara os padrões identificados com as diretrizes da persona configurada no prompt de sistema.
3. Detecta desvios como uso de jargões inadequados, prolixidade excessiva ou excesso de subserviência.
4. Ajusta a redação da resposta para restabelecer a postura profissional e técnica esperada.

## 4. Guardrails & Invariantes de Segurança
Evitar bajulação, pedidos repetidos de desculpas e frases vagas que comprometam a autoridade técnica da persona.
