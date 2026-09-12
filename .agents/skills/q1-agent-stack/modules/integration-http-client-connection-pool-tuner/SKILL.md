---
name: integration-http-client-connection-pool-tuner
description: "Dimensionamento e sintonia de pool de conexões HTTP persistentes com controle de timeout e reaproveitamento de sockets."
domain: integration
status: unverified
source_repo: sheenabrantleybfl8f-png/ski@d2a5c2ad5635787568f419a5eac0d6ddc1995f2b:.agents/skills/q1-agent-stack/modules/integration-http-client-connection-pool-tuner/SKILL.md
license: MIT
---

# Integration Http Client Connection Pool Tuner

Configura os limites de conexões simultâneas, tempo máximo de inatividade (idle timeout) e keep-alive para clientes HTTP corporativos, maximizando o throughput de rede e prevenindo esgotamento de portas de socket do sistema operacional.

## 1. Gatilhos de Ativação & Recusa
- **Quando Usar:** Aplicações de backend que disparam volumes elevados de requisições externas para conjuntos restritos de servidores.
- **Quando Recusar:** Scripts efêmeros que disparam apenas uma requisição pontual e encerram imediatamente a execução.

## 2. Contrato de Entrada e Saída (TypeScript / Zod)
```typescript
import { z } from "zod";

export const IntegrationHttpClientConnectionPoolTunerInputSchema = z.object({
  maxTotalConnections: z.number().int().positive().default(100),
  maxConnectionsPerRoute: z.number().int().positive().default(20),
  idleTimeoutSeconds: z.number().int().positive().default(30),
  keepAliveTimeoutMs: z.number().int().positive().default(60000)
}).strict();

export const IntegrationHttpClientConnectionPoolTunerOutputSchema = z.object({
  activeConnectionsCount: z.number().int().nonnegative(),
  idleConnectionsCount: z.number().int().nonnegative(),
  isPoolSaturated: z.boolean()
}).strict();

export type TIntegrationHttpClientConnectionPoolTunerInput = z.infer<typeof IntegrationHttpClientConnectionPoolTunerInputSchema>;
export type TIntegrationHttpClientConnectionPoolTunerOutput = z.infer<typeof IntegrationHttpClientConnectionPoolTunerOutputSchema>;
```

## 3. Procedimento de Execução & Algoritmo
1. Aloca os limites globais e por rota no agente de conexões HTTP subjacente do runtime.
2. Monitora as conexões ativas e em espera mantendo estatísticas de saturação do pool.
3. Fecha proativamente sockets ociosos que ultrapassem o tempo de inatividade permitido.
4. Recicla sockets reutilizáveis garantindo aperto de mãos TLS amortizado entre sucessivas requisições.

## 4. Guardrails & Invariantes de Segurança
Nunca definir conexões ilimitadas sem teto para evitar colapso de sockets TCP (porta esgotada no sistema operacional).
