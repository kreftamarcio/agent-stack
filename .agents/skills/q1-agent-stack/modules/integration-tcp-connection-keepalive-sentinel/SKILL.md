---
name: integration-tcp-connection-keepalive-sentinel
description: "Configuração e verificação de sondas TCP Keep-Alive para prevenção de fechamento silencioso de conexões por firewalls."
domain: integration
status: unverified
source_repo: sheenabrantleybfl8f-png/ski@d2a5c2ad5635787568f419a5eac0d6ddc1995f2b:.agents/skills/q1-agent-stack/modules/integration-tcp-connection-keepalive-sentinel/SKILL.md
license: MIT
---

# Integration Tcp Connection Keepalive Sentinel

Ajusta os parâmetros de socket TCP (TCP_KEEPIDLE, TCP_KEEPINTVL, TCP_KEEPCNT) em clientes de longa duração, forçando a emissão de pacotes de sondagem para manter tabelas de estado de roteadores e firewalls ativas.

## 1. Gatilhos de Ativação & Recusa
- **Quando Usar:** Conexões com bancos de dados remotos, brokers de mensageria e túneis de rede que fiquem inativos por minutos.
- **Quando Recusar:** Comunicação HTTP/1.1 de curta duração com fechamento imediato (Connection: close).

## 2. Contrato de Entrada e Saída (TypeScript / Zod)
```typescript
import { z } from "zod";

export const IntegrationTcpConnectionKeepaliveSentinelInputSchema = z.object({
  socketFileDescriptor: z.number().int().positive().optional(),
  keepIdleSeconds: z.number().int().positive().default(60),
  keepIntervalSeconds: z.number().int().positive().default(10),
  keepCountProbes: z.number().int().positive().default(5)
}).strict();

export const IntegrationTcpConnectionKeepaliveSentinelOutputSchema = z.object({
  isKeepAliveConfigured: z.boolean(),
  effectiveIdleSeconds: z.number().int().positive(),
  osSocketStatus: z.string()
}).strict();

export type TIntegrationTcpConnectionKeepaliveSentinelInput = z.infer<typeof IntegrationTcpConnectionKeepaliveSentinelInputSchema>;
export type TIntegrationTcpConnectionKeepaliveSentinelOutput = z.infer<typeof IntegrationTcpConnectionKeepaliveSentinelOutputSchema>;
```

## 3. Procedimento de Execução & Algoritmo
1. Verifica se a opção SO_KEEPALIVE encontra-se habilitada no socket de rede do cliente.
2. Configura o tempo de inatividade inicial antes do disparo da primeira sonda (TCP_KEEPIDLE).
3. Ajusta o intervalo de repetição entre sondas subsequentes e a contagem máxima de tentativas sem resposta.
4. Retorna confirmação de proteção ativa prevenindo encerramento abrupto por timeout de intermediários.

## 4. Guardrails & Invariantes de Segurança
Garantir que o valor de keepIdleSeconds seja inferior ao timeout de inatividade configurado nos firewalls da rede.
