---
name: integration-grpc-bidirectional-streaming-channel-keeper
description: "Gestão resiliente de canais bidirecionais de streaming gRPC com tratamento de encerramento e reconexão transparente."
domain: integration
status: unverified
source_repo: sheenabrantleybfl8f-png/ski@d2a5c2ad5635787568f419a5eac0d6ddc1995f2b:.agents/skills/q1-agent-stack/modules/integration-grpc-bidirectional-streaming-channel-keeper/SKILL.md
license: MIT
---

# Integration Grpc Bidirectional Streaming Channel Keeper

Administra o ciclo de vida de fluxos bidirecionais gRPC contínuos, garantindo reabertura de canal sem perda de mensagens em buffer quando o servidor remoto reiniciar ou finalizar a conexão graciosamente.

## 1. Gatilhos de Ativação & Recusa
- **Quando Usar:** Integrações em tempo real de altíssimo desempenho entre serviços de machine learning e microsserviços centrais.
- **Quando Recusar:** Chamadas unárias pontuais que possam ser atendidas pelo modelo requisição-resposta tradicional.

## 2. Contrato de Entrada e Saída (TypeScript / Zod)
```typescript
import { z } from "zod";

export const IntegrationGrpcBidirectionalStreamingChannelKeeperInputSchema = z.object({
  grpcServerTargetUrl: z.string(),
  channelState: z.enum(['IDLE', 'CONNECTING', 'READY', 'TRANSIENT_FAILURE', 'SHUTDOWN']),
  pendingMessagesInBuffer: z.number().int().nonnegative()
}).strict();

export const IntegrationGrpcBidirectionalStreamingChannelKeeperOutputSchema = z.object({
  isChannelHealthy: z.boolean(),
  reconnectScheduled: z.boolean(),
  messagesReplayedCount: z.number().int().nonnegative()
}).strict();

export type TIntegrationGrpcBidirectionalStreamingChannelKeeperInput = z.infer<typeof IntegrationGrpcBidirectionalStreamingChannelKeeperInputSchema>;
export type TIntegrationGrpcBidirectionalStreamingChannelKeeperOutput = z.infer<typeof IntegrationGrpcBidirectionalStreamingChannelKeeperOutputSchema>;
```

## 3. Procedimento de Execução & Algoritmo
1. Monitora o estado de conectividade do canal gRPC subjacente capturando transições de conectividade.
2. Ao detectar falha transitória ou encerramento, retém mensagens pendentes em buffer de memória seguro.
3. Aciona novo aperto de mãos com o endpoint remoto aplicando backoff exponencial suave.
4. Reconecta o fluxo de dados e descarrega as mensagens do buffer na ordem original de enfileiramento.

## 4. Guardrails & Invariantes de Segurança
Definir teto de tamanho para o buffer em memória para prevenir estouro de Heap em desconexões prolongadas.
