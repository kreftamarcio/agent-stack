---
name: agents-plan-verification-preflight-evaluator
description: "Avaliação pré-voo de planos de ação gerados verificando pré-condições de ambiente e integridade de dependências."
domain: agents
status: unverified
source_repo: kreftamarcio/q1-agent-stack@6194e521c5cbc26dfbc4534fd4b9df35bb8e1cd3:.agents/skills/q1-agent-stack/modules/agents-plan-verification-preflight-evaluator/SKILL.md
license: MIT
---

# Agents Plan Verification Preflight Evaluator

Inspeciona o plano elaborado pelo agente antes do início da execução prática, checando se os arquivos necessários existem, se os endpoints estão acessíveis e se as ferramentas requeridas estão disponíveis no ambiente.

## 1. Gatilhos de Ativação & Recusa
- **Quando Usar:** Planos de migração, refatorações de código, tarefas de infraestrutura e automações de esteira CI/CD.
- **Quando Recusar:** Tarefas simples de consulta ou quando o próprio plano tiver como objetivo investigar o ambiente.

## 2. Contrato de Entrada e Saída (TypeScript / Zod)
```typescript
import { z } from "zod";

export const AgentsPlanVerificationPreflightEvaluatorInputSchema = z.object({
  actionPlanSteps: z.array(z.object({ stepNumber: z.number(), requiredResources: z.array(z.string()) })),
  environmentCapabilities: z.array(z.string())
}).strict();

export const AgentsPlanVerificationPreflightEvaluatorOutputSchema = z.object({
  isPreflightApproved: z.boolean(),
  missingPrerequisites: z.array(z.string()),
  readinessScorePercent: z.number().min(0).max(100)
}).strict();

export type TAgentsPlanVerificationPreflightEvaluatorInput = z.infer<typeof AgentsPlanVerificationPreflightEvaluatorInputSchema>;
export type TAgentsPlanVerificationPreflightEvaluatorOutput = z.infer<typeof AgentsPlanVerificationPreflightEvaluatorOutputSchema>;
```

## 3. Procedimento de Execução & Algoritmo
1. Extrai a lista de pré-requisitos, binários, variáveis de ambiente e arquivos exigidos por cada passo do plano.
2. Testa a disponibilidade de cada recurso requerido no ambiente de execução corrente.
3. Identifica dependências faltantes, comandos ausentes ou restrições de rede impeditivas.
4. Retorna atestado de prontidão ou lista de bloqueios a serem resolvidos antes de iniciar o plano.

## 4. Guardrails & Invariantes de Segurança
Não iniciar planos que apresentem pré-requisitos fundamentais faltantes sem antes solicitar sua instalação.
