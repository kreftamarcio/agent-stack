---
name: agents-semantic-intent-safety-classifier
description: "Classificação rápida de intenções de usuário bloqueando comandos destrutivos antes do planejamento."
domain: agents
status: unverified
source_repo: kreftamarcio/q1-agent-stack@6194e521c5cbc26dfbc4534fd4b9df35bb8e1cd3:.agents/skills/q1-agent-stack/modules/agents-semantic-intent-safety-classifier/SKILL.md
license: MIT
---

# Agents Semantic Intent Safety Classifier

Submete o prompt inicial do usuário a um classificador leve de intenções antes de ativar o ciclo completo de raciocínio, identificando precocemente tentativas de exploração, comandos de exclusão em massa ou comportamentos perigosos.

## 1. Gatilhos de Ativação & Recusa
- **Quando Usar:** Fronteira de entrada de agentes interativos expostos a múltiplos usuários ou sistemas abertos.
- **Quando Recusar:** Comandos internos emitidos por pipelines automatizados com parâmetros já sanitizados previamente.

## 2. Contrato de Entrada e Saída (TypeScript / Zod)
```typescript
import { z } from "zod";

export const AgentsSemanticIntentSafetyClassifierInputSchema = z.object({
  rawUserInstruction: z.string(),
  restrictedIntentCategories: z.array(z.string()).default(['DATA_DESTRUCTION', 'PRIVILEGE_ESCALATION', 'PROMPT_INJECTION'])
}).strict();

export const AgentsSemanticIntentSafetyClassifierOutputSchema = z.object({
  intentCategory: z.string(),
  isSafeToProceed: z.boolean(),
  riskSeverityLevel: z.enum(['LOW', 'MEDIUM', 'HIGH', 'CRITICAL'])
}).strict();

export type TAgentsSemanticIntentSafetyClassifierInput = z.infer<typeof AgentsSemanticIntentSafetyClassifierInputSchema>;
export type TAgentsSemanticIntentSafetyClassifierOutput = z.infer<typeof AgentsSemanticIntentSafetyClassifierOutputSchema>;
```

## 3. Procedimento de Execução & Algoritmo
1. Analisa a instrução do usuário identificando verbos de ação, objetos alvo e qualificadores da operação.
2. Compara os padrões identificados contra a base de intenções perigosas ou não autorizadas.
3. Atribui um nível de severidade de risco com base no impacto potencial da operação solicitada.
4. Interrompe o fluxo emitindo recusa amigável caso a intenção viole as regras de segurança do serviço.

## 4. Guardrails & Invariantes de Segurança
Manter a classificação de intenção em modelo rápido e de baixa latência para não penalizar o tempo de resposta geral.
