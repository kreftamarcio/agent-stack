---
name: automation-distributed-lock-fencing-token-validator
description: "Validador de fencing tokens para locks distribuídos visando prevenção de escrita por nós atrasados (zombie nodes)."
domain: automation
status: unverified
source_repo: kreftamarcio/q1-agent-stack@aa7ea733ed4875fce085320d7b533bd724c10377:.agents/skills/q1-agent-stack/modules/automation-distributed-lock-fencing-token-validator/SKILL.md
license: MIT
---

# Automation Distributed Lock Fencing Token Validator

Protege recursos compartilhados contra escritas corrompidas por processos que perderam o lock devido a pausas de garbage collection ou latência de rede, exigindo tokens monotonicamente crescentes.

## 1. Gatilhos de Ativação & Recusa
- **Quando Usar:** Atualização de arquivos, bancos de dados ou objetos compartilhados após obtenção de lock distribuído.
- **Quando Recusar:** Operações protegidas por bancos com controle de concorrência multiversão (MVCC) nativo.

## 2. Contrato de Entrada e Saída (TypeScript / Zod)
```typescript
import { z } from "zod";

export const AutomationDistributedLockFencingTokenValidatorInputSchema = z.object({
  resourceIdentifier: z.string(),
  incomingFencingToken: z.number().int().positive(),
  lastObservedFencingToken: z.number().int().nonnegative()
}).strict();

export const AutomationDistributedLockFencingTokenValidatorOutputSchema = z.object({
  isWriteAuthorized: z.boolean(),
  updatedLastObservedToken: z.number().int().positive(),
  rejectionReason: z.string().optional()
}).strict();

export type TAutomationDistributedLockFencingTokenValidatorInput = z.infer<typeof AutomationDistributedLockFencingTokenValidatorInputSchema>;
export type TAutomationDistributedLockFencingTokenValidatorOutput = z.infer<typeof AutomationDistributedLockFencingTokenValidatorOutputSchema>;
```

## 3. Procedimento de Execução & Algoritmo
1. Compara o token de esgrima da requisição de escrita com o último token registrado para o recurso.
2. Se o token recebido for estritamente maior que o último registrado, autoriza a modificação.
3. Atualiza o valor do último token observado atomicamente na camada de dados do recurso.
4. Se o token for menor ou igual, bloqueia sumariamente a operação acusando nó desatualizado.

## 4. Guardrails & Invariantes de Segurança
Rejeitar sumariamente escritas com fencing tokens inferiores ou iguais ao último token validado.
