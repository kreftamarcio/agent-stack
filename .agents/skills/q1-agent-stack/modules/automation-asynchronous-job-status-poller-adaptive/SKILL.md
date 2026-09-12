---
name: automation-asynchronous-job-status-poller-adaptive
description: "Sondador adaptativo de status para tarefas assíncronas de longa duração com detecção de timeout e backoff."
domain: automation
status: unverified
source_repo: kreftamarcio/q1-agent-stack@aa7ea733ed4875fce085320d7b533bd724c10377:.agents/skills/q1-agent-stack/modules/automation-asynchronous-job-status-poller-adaptive/SKILL.md
license: MIT
---

# Automation Asynchronous Job Status Poller Adaptive

Monitora periodicamente o progresso de tarefas em lote ou execuções de treinamento assíncronas, dilatando dinamicamente o intervalo de checagem à medida que o job demora, minimizando requisições desnecessárias.

## 1. Gatilhos de Ativação & Recusa
- **Quando Usar:** Acompanhamento de processos assíncronos externos (geração de vídeos, relatórios, extrações ETL).
- **Quando Recusar:** Sistemas que suportam notificações push por webhooks ou WebSockets bidirecionais.

## 2. Contrato de Entrada e Saída (TypeScript / Zod)
```typescript
import { z } from "zod";

export const AutomationAsynchronousJobStatusPollerAdaptiveInputSchema = z.object({
  jobIdentifier: z.string(),
  pollingIntervalSec: z.number().positive().default(5),
  maxPollingDurationSec: z.number().positive().default(1800),
  backoffMultiplier: z.number().min(1.0).default(1.2)
}).strict();

export const AutomationAsynchronousJobStatusPollerAdaptiveOutputSchema = z.object({
  finalJobStatus: z.enum(['SUCCEEDED', 'FAILED', 'TIMED_OUT', 'CANCELLED']),
  totalPollRequestsMade: z.number().int().positive(),
  durationElapsedSeconds: z.number().positive(),
  resultPayload: z.record(z.unknown()).optional()
}).strict();

export type TAutomationAsynchronousJobStatusPollerAdaptiveInput = z.infer<typeof AutomationAsynchronousJobStatusPollerAdaptiveInputSchema>;
export type TAutomationAsynchronousJobStatusPollerAdaptiveOutput = z.infer<typeof AutomationAsynchronousJobStatusPollerAdaptiveOutputSchema>;
```

## 3. Procedimento de Execução & Algoritmo
1. Inicia o loop de sondagem disparando consulta de status do job no endpoint remoto.
2. Avalia a resposta; se o status for pendente, calcula o próximo intervalo de espera aplicando o multiplicador.
3. Verifica se o tempo total decorrido superou a duração máxima autorizada interrompendo por timeout.
4. Ao detectar conclusão ou falha, encerra a rotina devolvendo o payload final consolidado.

## 4. Guardrails & Invariantes de Segurança
Interromper a sondagem e levantar alerta se o endpoint remoto retornar erros 5xx consecutivamente por 3 vezes.
