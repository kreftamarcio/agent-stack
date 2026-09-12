---
name: agents-agent-lifecycle-telemetry-emitter
description: "Emissão de telemetria padronizada de ciclo de vida (inicialização, execução, suspensão, conclusão)."
domain: agents
status: unverified
source_repo: kreftamarcio/q1-agent-stack@6194e521c5cbc26dfbc4534fd4b9df35bb8e1cd3:.agents/skills/q1-agent-stack/modules/agents-agent-lifecycle-telemetry-emitter/SKILL.md
license: MIT
---

# Agents Agent Lifecycle Telemetry Emitter

Coleta e publica métricas de observabilidade estruturadas em formato OpenTelemetry a cada transição de fase do agente, medindo tempo de inferência, custo de tokens acumulado e latência de ferramentas para monitoramento centralizado.

## 1. Gatilhos de Ativação & Recusa
- **Quando Usar:** Agentes em ambiente de produção integrados a plataformas de APM (Datadog, Prometheus, Grafana).
- **Quando Recusar:** Execuções de teste em ambiente de desenvolvimento local desconectadas de coletores de telemetria.

## 2. Contrato de Entrada e Saída (TypeScript / Zod)
```typescript
import { z } from "zod";

export const AgentsAgentLifecycleTelemetryEmitterInputSchema = z.object({
  agentSessionId: z.string(),
  lifecycleEvent: z.enum(['INITIALIZED', 'PLANNING_STARTED', 'TOOL_INVOKED', 'CRITIQUE_APPLIED', 'COMPLETED', 'FAILED']),
  metricsPayload: z.record(z.unknown())
}).strict();

export const AgentsAgentLifecycleTelemetryEmitterOutputSchema = z.object({
  telemetryEmittedSuccessfully: z.boolean(),
  telemetryEventTimestamp: z.string(),
  traceSpanIdentifier: z.string()
}).strict();

export type TAgentsAgentLifecycleTelemetryEmitterInput = z.infer<typeof AgentsAgentLifecycleTelemetryEmitterInputSchema>;
export type TAgentsAgentLifecycleTelemetryEmitterOutput = z.infer<typeof AgentsAgentLifecycleTelemetryEmitterOutputSchema>;
```

## 3. Procedimento de Execução & Algoritmo
1. Captura o evento de transição de ciclo de vida e agrega as métricas operacionais da etapa.
2. Associa o identificador de sessão e o traceparent distribuído para correlação com serviços adjacentes.
3. Formata o evento no padrão OpenTelemetry Events ou métricas de contador e histograma.
4. Despacha o pacote de telemetria de forma assíncrona sem bloquear o fluxo principal do agente.

## 4. Guardrails & Invariantes de Segurança
Garantir que a coleta de telemetria nunca propague senhas, tokens ou dados pessoais nos atributos de evento.
