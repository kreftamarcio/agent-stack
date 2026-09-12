---
name: automation-failure-triage-deterministic-classifier
description: "Classificador determinístico de falhas em automações distinguindo erros transientes, sintáticos e de infraestrutura."
domain: automation
status: unverified
source_repo: kreftamarcio/q1-agent-stack@aa7ea733ed4875fce085320d7b533bd724c10377:.agents/skills/q1-agent-stack/modules/automation-failure-triage-deterministic-classifier/SKILL.md
license: MIT
---

# Automation Failure Triage Deterministic Classifier

Mapeia códigos de status HTTP, mensagens de erro de driver de banco de dados e exceções de sistema em categorias padronizadas de decisão operacional (RETRY, DLQ, ABORT, ALERT_ONCALL).

## 1. Gatilhos de Ativação & Recusa
- **Quando Usar:** Tratamento de exceções em nós centrais de controle de erro de workflows de automação.
- **Quando Recusar:** Fluxos triviais onde qualquer erro deve apenas encerrar a execução imediatamente.

## 2. Contrato de Entrada e Saída (TypeScript / Zod)
```typescript
import { z } from "zod";

export const AutomationFailureTriageDeterministicClassifierInputSchema = z.object({
  httpStatusCode: z.number().int().optional(),
  exceptionMessage: z.string(),
  errorOriginNode: z.string()
}).strict();

export const AutomationFailureTriageDeterministicClassifierOutputSchema = z.object({
  failureClassification: z.enum(['TRANSIENT_NETWORK', 'INFRASTRUCTURE_UNAVAILABLE', 'CONTRACT_VIOLATION', 'AUTHENTICATION_REVOKED', 'UNKNOWN_UNRECOVERABLE']),
  recommendedAction: z.enum(['RETRY_WITH_BACKOFF', 'ROUTE_TO_DLQ', 'ABORT_WORKFLOW', 'TRIGGER_PAGERDUTY']),
  shouldAlertHuman: z.boolean()
}).strict();

export type TAutomationFailureTriageDeterministicClassifierInput = z.infer<typeof AutomationFailureTriageDeterministicClassifierInputSchema>;
export type TAutomationFailureTriageDeterministicClassifierOutput = z.infer<typeof AutomationFailureTriageDeterministicClassifierOutputSchema>;
```

## 3. Procedimento de Execução & Algoritmo
1. Analisa o código de status HTTP; 429, 502, 503 e 504 são categorizados como transientes de rede.
2. Erros 401 e 403 são categorizados como autenticação revogada exigindo alerta imediato à equipe.
3. Erros de parsing JSON ou validação Zod são classificados como violação de contrato e enviados à DLQ.
4. Devolve a classificação estrita juntamente com a ação operacional determinística correspondente.

## 4. Guardrails & Invariantes de Segurança
Nunca classificar erros de violação de contrato ou autenticação como passíveis de retentativa cega.
