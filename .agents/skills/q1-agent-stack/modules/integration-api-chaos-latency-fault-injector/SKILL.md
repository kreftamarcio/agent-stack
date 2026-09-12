---
name: integration-api-chaos-latency-fault-injector
description: "Injeção controlada de latência artificial e falhas transitórias em clientes HTTP para validação de resiliência."
domain: integration
status: unverified
source_repo: sheenabrantleybfl8f-png/ski@d2a5c2ad5635787568f419a5eac0d6ddc1995f2b:.agents/skills/q1-agent-stack/modules/integration-api-chaos-latency-fault-injector/SKILL.md
license: MIT
---

# Integration Api Chaos Latency Fault Injector

Interfere deliberadamente nas requisições de clientes de integração simulando lentidões aleatórias, erros 503 e encerramentos abruptos de conexão em ambientes controlados para comprovar o funcionamento de circuit breakers e timeouts.

## 1. Gatilhos de Ativação & Recusa
- **Quando Usar:** Ambientes de homologação, testes de caos, validação de robustez de pipelines e provas de carga.
- **Quando Recusar:** Ambientes de produção ou execuções que envolvam contas reais de clientes sem plano de teste de caos aprovado.

## 2. Contrato de Entrada e Saída (TypeScript / Zod)
```typescript
import { z } from "zod";

export const IntegrationApiChaosLatencyFaultInjectorInputSchema = z.object({
  faultType: z.enum(['LATENCY', 'ERROR_503', 'CONNECTION_RESET']),
  failureProbabilityPercent: z.number().min(0).max(100).default(20),
  injectedLatencyDurationMs: z.number().int().positive().default(2000)
}).strict();

export const IntegrationApiChaosLatencyFaultInjectorOutputSchema = z.object({
  isFaultTriggered: z.boolean(),
  appliedFaultDetails: z.string(),
  latencySimulatedMs: z.number().int().nonnegative()
}).strict();

export type TIntegrationApiChaosLatencyFaultInjectorInput = z.infer<typeof IntegrationApiChaosLatencyFaultInjectorInputSchema>;
export type TIntegrationApiChaosLatencyFaultInjectorOutput = z.infer<typeof IntegrationApiChaosLatencyFaultInjectorOutputSchema>;
```

## 3. Procedimento de Execução & Algoritmo
1. Sorteia valor aleatório ponderado pela probabilidade de falha configurada para a simulação de caos.
2. Se sorteado para injeção de latência, suspende temporariamente a thread de rede pelo intervalo especificado.
3. Se sorteado para erro de protocolo, simula resposta de serviço indisponível com código HTTP 503 Service Unavailable.
4. Registra os parâmetros do teste de caos nos metadados de execução para fins de auditoria de testes.

## 4. Guardrails & Invariantes de Segurança
Garantir chave mestre de desativação instantânea e impedir terminantemente a execução deste módulo em ambiente de produção.
