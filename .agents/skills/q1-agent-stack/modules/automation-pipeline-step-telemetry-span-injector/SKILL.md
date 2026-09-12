---
name: automation-pipeline-step-telemetry-span-injector
description: "Injetor automático de spans e rastreamento distribuído (OpenTelemetry) para passos de automação."
domain: automation
status: unverified
source_repo: kreftamarcio/q1-agent-stack@aa7ea733ed4875fce085320d7b533bd724c10377:.agents/skills/q1-agent-stack/modules/automation-pipeline-step-telemetry-span-injector/SKILL.md
license: MIT
---

# Automation Pipeline Step Telemetry Span Injector

Propaga identificadores de correlação (traceId, spanId) através de etapas de execução de pipelines e filas de mensagens, permitindo visualização end-to-end do ciclo de vida da automação em ferramentas de tracing.

## 1. Gatilhos de Ativação & Recusa
- **Quando Usar:** Pipelines de dados e automações corporativas distribuídas entre múltiplos nós ou serviços.
- **Quando Recusar:** Scripts locais descartáveis sem instrumentação ou telemetria centralizada.

## 2. Contrato de Entrada e Saída (TypeScript / Zod)
```typescript
import { z } from "zod";

export const AutomationPipelineStepTelemetrySpanInjectorInputSchema = z.object({
  stepName: z.string(),
  incomingTraceparent: z.string().optional(),
  stepMetadata: z.record(z.string())
}).strict();

export const AutomationPipelineStepTelemetrySpanInjectorOutputSchema = z.object({
  traceparent: z.string(),
  spanId: z.string(),
  traceId: z.string(),
  spanStartIsoTimestamp: z.string()
}).strict();

export type TAutomationPipelineStepTelemetrySpanInjectorInput = z.infer<typeof AutomationPipelineStepTelemetrySpanInjectorInputSchema>;
export type TAutomationPipelineStepTelemetrySpanInjectorOutput = z.infer<typeof AutomationPipelineStepTelemetrySpanInjectorOutputSchema>;
```

## 3. Procedimento de Execução & Algoritmo
1. Inspeciona se há traceparent prévio nos cabeçalhos da mensagem ou requisição recebida.
2. Caso inexista, gera um novo identificador traceId compatível com a especificação W3C Trace Context.
3. Cria um spanId exclusivo para a etapa atual registrando o início da execução com alta precisão temporal.
4. Formata e propaga o traceparent unificado nos metadados transmitidos aos nós adjacentes.

## 4. Guardrails & Invariantes de Segurança
Não registrar dados sensíveis ou segredos corporativos nas tags ou atributos dos spans.
