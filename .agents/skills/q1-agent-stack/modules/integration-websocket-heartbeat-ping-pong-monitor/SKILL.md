---
name: integration-websocket-heartbeat-ping-pong-monitor
description: "Monitoramento bidirecional de liveness com ping/pong para detecção de conexões fantasmas em WebSockets."
domain: integration
status: unverified
source_repo: sheenabrantleybfl8f-png/ski@d2a5c2ad5635787568f419a5eac0d6ddc1995f2b:.agents/skills/q1-agent-stack/modules/integration-websocket-heartbeat-ping-pong-monitor/SKILL.md
license: MIT
---

# Integration Websocket Heartbeat Ping Pong Monitor

Envia quadros de ping em intervalos regulares e monitora o recebimento das respectivas respostas pong, identificando conexões silenciosamente rompidas por firewalls ou NAT e acionando reconexão controlada.

## 1. Gatilhos de Ativação & Recusa
- **Quando Usar:** Canais WebSocket de longa duração para chat, notificações em tempo real e cotações de mercado.
- **Quando Recusar:** Requisições HTTP convencionais baseadas no modelo requisição-resposta síncrono.

## 2. Contrato de Entrada e Saída (TypeScript / Zod)
```typescript
import { z } from "zod";

export const IntegrationWebsocketHeartbeatPingPongMonitorInputSchema = z.object({
  pingIntervalMs: z.number().int().positive().default(30000),
  pongTimeoutMs: z.number().int().positive().default(5000),
  lastPongReceivedTimestamp: z.number().int()
}).strict();

export const IntegrationWebsocketHeartbeatPingPongMonitorOutputSchema = z.object({
  isConnectionAlive: z.boolean(),
  missedPongsCount: z.number().int().nonnegative(),
  shouldTriggerReconnect: z.boolean()
}).strict();

export type TIntegrationWebsocketHeartbeatPingPongMonitorInput = z.infer<typeof IntegrationWebsocketHeartbeatPingPongMonitorInputSchema>;
export type TIntegrationWebsocketHeartbeatPingPongMonitorOutput = z.infer<typeof IntegrationWebsocketHeartbeatPingPongMonitorOutputSchema>;
```

## 3. Procedimento de Execução & Algoritmo
1. Dispara um frame de ping pelo canal socket e agenda temporizador de timeout de resposta.
2. Ao receber o frame de pong correspondente, atualiza o timestamp de última resposta e zera o contador de falhas.
3. Se o temporizador expirar sem resposta, incrementa o contador de pongs perdidos.
4. Caso o limiar de ausência seja atingido, encerra o canal socket e solicita procedimento de reconexão.

## 4. Guardrails & Invariantes de Segurança
Encerrar formalmente o socket com código de fechamento apropriado (1006/1000) antes de tentar nova conexão.
