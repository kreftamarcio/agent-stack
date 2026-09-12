---
name: integration-resilient-polling-completion-waiter
description: "Sondagem adaptativa para conclusão de tarefas assíncronas com intervalo progressivo e detecção de timeout."
domain: integration
status: unverified
source_repo: kreftamarcio/q1-agent-stack@d2a5c2ad5635787568f419a5eac0d6ddc1995f2b:.agents/skills/q1-agent-stack/modules/integration-resilient-polling-completion-waiter/SKILL.md
license: MIT
---

# Integration Resilient Polling Completion Waiter

Executa verificações periódicas no endpoint de status de tarefas demoradas em segundo plano, incrementando o intervalo entre tentativas para balancear tempo de resposta e consumo de conexões do servidor.

## 1. Gatilhos de Ativação & Recusa
- **Quando Usar:** Acompanhamento de processos assíncronos como emissão de relatórios, treinamento de modelos e transcodificação.
- **Quando Recusar:** Operações que ofereçam suporte nativo a notificações por webhook ou canais SSE/WebSockets.

## 2. Contrato de Entrada e Saída (TypeScript / Zod)
```typescript
import { z } from "zod";

export const IntegrationResilientPollingCompletionWaiterInputSchema = z.object({
  taskStatusUrl: z.string().url(),
  initialIntervalMs: z.number().int().positive().default(1000),
  maxIntervalMs: z.number().int().positive().default(10000),
  maxWaitTimeoutSeconds: z.number().int().positive().default(300)
}).strict();

export const IntegrationResilientPollingCompletionWaiterOutputSchema = z.object({
  finalTaskStatus: z.enum(['COMPLETED', 'FAILED', 'TIMED_OUT']),
  resultPayloadUrl: z.string().url().optional(),
  totalPollingAttempts: z.number().int().positive()
}).strict();

export type TIntegrationResilientPollingCompletionWaiterInput = z.infer<typeof IntegrationResilientPollingCompletionWaiterInputSchema>;
export type TIntegrationResilientPollingCompletionWaiterOutput = z.infer<typeof IntegrationResilientPollingCompletionWaiterOutputSchema>;
```

## 3. Procedimento de Execução & Algoritmo
1. Dispara a consulta inicial ao endpoint de status da tarefa capturando o estado corrente.
2. Se o status for concluído com sucesso, extrai a URL ou os dados do resultado final.
3. Se o status ainda for pendente, calcula o próximo intervalo com expansão suave e aguarda.
4. Interrompe a sondagem e aciona falha por timeout caso o tempo total ultrapasse o limite configurado.

## 4. Guardrails & Invariantes de Segurança
Encerrar a sondagem imediatamente caso o servidor retorne status permanente de erro na tarefa (FAILED).
