---
name: automation-webhook-replay-attack-hmac-guard
description: "Filtro de validação de webhooks contra ataques de repetição utilizando assinatura HMAC-SHA256 e janela temporal."
domain: automation
status: unverified
source_repo: kreftamarcio/q1-agent-stack@aa7ea733ed4875fce085320d7b533bd724c10377:.agents/skills/q1-agent-stack/modules/automation-webhook-replay-attack-hmac-guard/SKILL.md
license: MIT
---

# Automation Webhook Replay Attack Hmac Guard

Verifica a autenticidade e frescor de payloads de webhooks recebidos, exigindo hash criptográfico válido do corpo e rejeitando timestamps fora da tolerância operacional definida.

## 1. Gatilhos de Ativação & Recusa
- **Quando Usar:** Recepção de notificações críticas de pagamento (Stripe, Mercado Pago), gateways e terceiros.
- **Quando Recusar:** Endpoints internos protegidos por mTLS em redes privadas fechadas.

## 2. Contrato de Entrada e Saída (TypeScript / Zod)
```typescript
import { z } from "zod";

export const AutomationWebhookReplayAttackHmacGuardInputSchema = z.object({
  rawPayload: z.string(),
  providedSignature: z.string(),
  payloadTimestamp: z.number().int().positive(),
  toleranceSeconds: z.number().int().positive().default(300),
  secretKeyReference: z.string()
}).strict();

export const AutomationWebhookReplayAttackHmacGuardOutputSchema = z.object({
  isValid: z.boolean(),
  ageSeconds: z.number(),
  rejectionReason: z.string().optional(),
  computedHmacDigest: z.string()
}).strict();

export type TAutomationWebhookReplayAttackHmacGuardInput = z.infer<typeof AutomationWebhookReplayAttackHmacGuardInputSchema>;
export type TAutomationWebhookReplayAttackHmacGuardOutput = z.infer<typeof AutomationWebhookReplayAttackHmacGuardOutputSchema>;
```

## 3. Procedimento de Execução & Algoritmo
1. Valida se o timestamp do webhook está dentro da tolerância de tempo permitida (drifting check).
2. Concatena o timestamp e o payload bruto exatamente conforme o padrão do provedor emissor.
3. Calcula o digest HMAC-SHA256 utilizando a chave secreta de forma protegida em memória.
4. Compara a assinatura calculada com a recebida usando algoritmo de tempo constante contra timing attacks.

## 4. Guardrails & Invariantes de Segurança
Rejeitar payloads com tempo de envio superior a 300 segundos em relação ao relógio local.
