---
name: security-websocket-origin-ticket-authenticator
description: "Handshake de WebSocket seguro com validação de cabeçalho Origin e autenticação baseada em ticket de uso único de curta duração."
domain: security
status: unverified
source_repo: kreftamarcio/q1-agent-stack@50ae231449512c7f011311ee9484f270627ac8ef:.agents/skills/q1-agent-stack/modules/security-websocket-origin-ticket-authenticator/SKILL.md
license: MIT
---

# Security Websocket Origin Ticket Authenticator

Mitiga vulnerabilidades de Cross-Site WebSocket Hijacking (CSWSH) validando a origem da requisição e exigindo ticket efêmero assinado no handshake.

## 1. Gatilhos de Ativação & Recusa
- **Quando Usar:** Conexões WebSocket em tempo real para chats corporativos, dashboards financeiros e controle de dispositivos.
- **Quando Recusar:** Comunicação via WebSocket público anônimo com dados estritamente de leitura pública.

## 2. Contrato de Entrada e Saída (TypeScript / Zod)
```typescript
import { z } from "zod";

export const SecurityWebsocketOriginTicketAuthenticatorInputSchema = z.object({
  handshakeOrigin: z.string().url(),
  oneTimeTicket: z.string().min(32),
  ticketTtlSeconds: z.number().int().min(5).max(60).default(30)
}).strict();

export const SecurityWebsocketOriginTicketAuthenticatorOutputSchema = z.object({
  handshakeApproved: z.boolean(),
  authenticatedUserId: z.string().optional(),
  sessionTicketBurned: z.boolean(),
  rejectionReason: z.string().optional()
}).strict();

export type TSecurityWebsocketOriginTicketAuthenticatorInput = z.infer<typeof SecurityWebsocketOriginTicketAuthenticatorInputSchema>;
export type TSecurityWebsocketOriginTicketAuthenticatorOutput = z.infer<typeof SecurityWebsocketOriginTicketAuthenticatorOutputSchema>;
```

## 3. Procedimento de Execução & Algoritmo
1. Valida o cabeçalho Origin do handshake HTTP de upgrade contra a allowlist autorizada.
2. Inspeciona o token de ticket descartável resgatando o identificador do usuário autenticado.
3. 'Queima' (invalida atômica) o ticket de forma que ele não possa ser reaproveitado em uma segunda conexão.
4. Autoriza o upgrade da conexão WebSocket vinculando a sessão à identidade comprovada.

## 4. Guardrails & Invariantes de Segurança
Proibido autenticar WebSockets através de cookies de sessão sem validação estrita de CSRF/Origin.
