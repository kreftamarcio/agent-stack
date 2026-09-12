---
name: automation-graceful-drain-sigterm-handler
description: "Gerenciador de encerramento suave (graceful shutdown) com drenagem controlada de tarefas ativas em sinal SIGTERM."
domain: automation
status: unverified
source_repo: kreftamarcio/q1-agent-stack@aa7ea733ed4875fce085320d7b533bd724c10377:.agents/skills/q1-agent-stack/modules/automation-graceful-drain-sigterm-handler/SKILL.md
license: MIT
---

# Automation Graceful Drain Sigterm Handler

Intercepta sinais de término emitidos por orquestradores (Kubernetes, Docker), interrompe o consumo de novas mensagens e aguarda a conclusão das tarefas ativas até o limite de tempo configurado.

## 1. Gatilhos de Ativação & Recusa
- **Quando Usar:** Microsserviços e workers em contêineres sujeitos a escala automática e reinicializações contínuas.
- **Quando Recusar:** Aplicações serverless efêmeras com tempo de execução curto gerenciado pela plataforma cloud.

## 2. Contrato de Entrada e Saída (TypeScript / Zod)
```typescript
import { z } from "zod";

export const AutomationGracefulDrainSigtermHandlerInputSchema = z.object({
  activeProcessingJobsCount: z.number().int().nonnegative(),
  drainTimeoutSeconds: z.number().int().positive().default(30),
  receivedSignal: z.enum(['SIGTERM', 'SIGINT'])
}).strict();

export const AutomationGracefulDrainSigtermHandlerOutputSchema = z.object({
  shutdownModeActive: z.boolean(),
  newJobsBlocked: z.boolean(),
  estimatedSafeDrainTimeSeconds: z.number(),
  actionOnTimeout: z.literal('FORCE_TERMINATE_SIGKILL')
}).strict();

export type TAutomationGracefulDrainSigtermHandlerInput = z.infer<typeof AutomationGracefulDrainSigtermHandlerInputSchema>;
export type TAutomationGracefulDrainSigtermHandlerOutput = z.infer<typeof AutomationGracefulDrainSigtermHandlerOutputSchema>;
```

## 3. Procedimento de Execução & Algoritmo
1. Captura o sinal do sistema operacional desativando imediatamente a aceitação de novas tarefas.
2. Informa aos balanceadores de carga e filas que o nó está em estado DRAINING.
3. Aguarda em loop não-bloqueante a conclusão das tarefas já em andamento liberando recursos alocados.
4. Caso o tempo limite de drenagem seja ultrapassado, força o fechamento e registra log forense de emergência.

## 4. Guardrails & Invariantes de Segurança
Garantir que conexões de banco de dados e canais de fila sejam fechados antes do processo encerrar.
