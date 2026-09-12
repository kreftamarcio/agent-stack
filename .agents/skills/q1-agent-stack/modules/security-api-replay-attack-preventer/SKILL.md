---
name: security-api-replay-attack-preventer
description: "Prevenção de ataques de repetição via assinaturas HMAC com timestamp e verificação de nonce com expiração atômica."
domain: security
status: unverified
source_repo: sheenabrantleybfl8f-png/ski@50ae231449512c7f011311ee9484f270627ac8ef:.agents/skills/q1-agent-stack/modules/security-api-replay-attack-preventer/SKILL.md
license: MIT
---

# Security Api Replay Attack Preventer

Valida que cada requisição de API seja única e recente, exigindo cabeçalhos de timestamp dentro de uma janela de tolerância e nonces descartáveis.

## 1. Gatilhos de Ativação & Recusa
- **Quando Usar:** Webhooks financeiros, endpoints de transferência de fundos e integrações críticas entre sistemas.
- **Quando Recusar:** Requisições GET puramente idempotentes e idempotentes com cache HTTP público.

## 2. Contrato de Entrada e Saída (TypeScript / Zod)
```typescript
import { z } from "zod";

export const SecurityApiReplayAttackPreventerInputSchema = z.object({
  requestNonce: z.string().min(16),
  requestTimestampIso: z.string().datetime(),
  maxAllowedSkewSeconds: z.number().int().min(10).max(300).default(60),
  receivedSignatureHex: z.string(),
  payloadBody: z.string()
}).strict();

export const SecurityApiReplayAttackPreventerOutputSchema = z.object({
  isRecent: z.boolean(),
  isNonceUnique: z.boolean(),
  isSignatureValid: z.boolean(),
  replayProtected: z.boolean()
}).strict();

export type TSecurityApiReplayAttackPreventerInput = z.infer<typeof SecurityApiReplayAttackPreventerInputSchema>;
export type TSecurityApiReplayAttackPreventerOutput = z.infer<typeof SecurityApiReplayAttackPreventerOutputSchema>;
```

## 3. Procedimento de Execução & Algoritmo
1. Compara o timestamp da requisição com o relógio do servidor rejeitando requisições com diferença > maxAllowedSkewSeconds.
2. Tenta registrar o nonce de forma atômica no cache distribuído com TTL igual à janela de tolerância.
3. Se o nonce já existir no cache, rejeita a requisição caracterizando tentativa de repetição (replay).
4. Computa a assinatura HMAC-SHA256 do payload concatenado com o nonce e timestamp e compara em tempo constante.

## 4. Guardrails & Invariantes de Segurança
Qualquer reutilização de nonce dentro da janela temporal de validade deve causar rejeição imediata da requisição.
