---
name: integration-api-gateway-request-correlation-injector
description: "Injeção e propagação distribuída de cabeçalhos de rastreabilidade (X-Correlation-ID e padrão W3C traceparent)."
domain: integration
status: unverified
source_repo: kreftamarcio/q1-agent-stack@d2a5c2ad5635787568f419a5eac0d6ddc1995f2b:.agents/skills/q1-agent-stack/modules/integration-api-gateway-request-correlation-injector/SKILL.md
license: MIT
---

# Integration Api Gateway Request Correlation Injector

Assegura que todas as chamadas HTTP recebidas e subsequentemente propagadas para serviços a jusante contenham identificadores universais exclusivos de transação para permitir observabilidade unificada em logs e APMs.

## 1. Gatilhos de Ativação & Recusa
- **Quando Usar:** Fronteiras de entrada de tráfego, gateways de API e clientes HTTP internos em malhas de microsserviços.
- **Quando Recusar:** Serviços isolados e sem dependências que não gerem chamadas de rede ou persistência externa.

## 2. Contrato de Entrada e Saída (TypeScript / Zod)
```typescript
import { z } from "zod";

export const IntegrationApiGatewayRequestCorrelationInjectorInputSchema = z.object({
  incomingHeaders: z.record(z.string()),
  generateIfMissing: z.boolean().default(true)
}).strict();

export const IntegrationApiGatewayRequestCorrelationInjectorOutputSchema = z.object({
  correlationId: z.string(),
  w3cTraceparent: z.string(),
  propagatedHeaders: z.record(z.string())
}).strict();

export type TIntegrationApiGatewayRequestCorrelationInjectorInput = z.infer<typeof IntegrationApiGatewayRequestCorrelationInjectorInputSchema>;
export type TIntegrationApiGatewayRequestCorrelationInjectorOutput = z.infer<typeof IntegrationApiGatewayRequestCorrelationInjectorOutputSchema>;
```

## 3. Procedimento de Execução & Algoritmo
1. Inspeciona os cabeçalhos recebidos em busca de X-Correlation-ID, X-Request-ID ou traceparent W3C.
2. Se um identificador válido existir, higieniza o formato e o preserva para o contexto da requisição.
3. Se ausente, gera um novo UUIDv4 e monta a tupla de rastreabilidade conforme a especificação W3C Trace Context.
4. Injeta os cabeçalhos em todas as requisições de saída geradas durante o processamento da requisição corrente.

## 4. Guardrails & Invariantes de Segurança
Higienizar identificadores recebidos de clientes públicos para impedir ataques de log injection com caracteres de controle.
