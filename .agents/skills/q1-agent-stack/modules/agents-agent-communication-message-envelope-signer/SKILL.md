---
name: agents-agent-communication-message-envelope-signer
description: "Assinatura criptográfica de mensagens trocadas entre agentes garantindo autenticidade e não-repúdio."
domain: agents
status: unverified
source_repo: kreftamarcio/q1-agent-stack@6194e521c5cbc26dfbc4534fd4b9df35bb8e1cd3:.agents/skills/q1-agent-stack/modules/agents-agent-communication-message-envelope-signer/SKILL.md
license: MIT
---

# Agents Agent Communication Message Envelope Signer

Aplica assinaturas digitais ou chaves HMAC aos envelopes de comunicação trocados entre agentes em redes distribuídas, assegurando que as mensagens não foram interceptadas, forjadas ou alteradas por terceiros maliciosos.

## 1. Gatilhos de Ativação & Recusa
- **Quando Usar:** Agentes que operam em múltiplos servidores, ambientes em nuvem híbrida ou redes corporativas abertas.
- **Quando Recusar:** Agentes executando em um único processo monolítico com compartilhamento direto de memória.

## 2. Contrato de Entrada e Saída (TypeScript / Zod)
```typescript
import { z } from "zod";

export const AgentsAgentCommunicationMessageEnvelopeSignerInputSchema = z.object({
  senderAgentId: z.string(),
  recipientAgentId: z.string(),
  messageContent: z.record(z.unknown()),
  signingPrivateKey: z.string().min(16)
}).strict();

export const AgentsAgentCommunicationMessageEnvelopeSignerOutputSchema = z.object({
  signedEnvelopeJson: z.object({
    sender: z.string(),
    recipient: z.string(),
    timestamp: z.number(),
    signature: z.string(),
    payload: z.record(z.unknown())
  }),
  isSignatureValid: z.boolean()
}).strict();

export type TAgentsAgentCommunicationMessageEnvelopeSignerInput = z.infer<typeof AgentsAgentCommunicationMessageEnvelopeSignerInputSchema>;
export type TAgentsAgentCommunicationMessageEnvelopeSignerOutput = z.infer<typeof AgentsAgentCommunicationMessageEnvelopeSignerOutputSchema>;
```

## 3. Procedimento de Execução & Algoritmo
1. Monta o envelope de mensagem contendo os identificadores de origem, destino e carimbo de tempo.
2. Serializa o corpo da mensagem de forma determinística ordenando todas as chaves alfabeticamente.
3. Computa a assinatura criptográfica utilizando a chave privada ou secreta compartilhada do remetente.
4. Anexa a assinatura ao envelope e transmite a mensagem para a fila de entrega do destinatário.

## 4. Guardrails & Invariantes de Segurança
Descartar silenciosamente mensagens cuja assinatura digital não confira com a chave pública do emissor declarado.
