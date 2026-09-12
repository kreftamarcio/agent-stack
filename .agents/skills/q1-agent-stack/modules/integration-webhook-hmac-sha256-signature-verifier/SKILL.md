---
name: integration-webhook-hmac-sha256-signature-verifier
description: "Verificação criptográfica em tempo constante de assinaturas HMAC-SHA256 em payloads de webhook com proteção anti-replay."
domain: integration
status: unverified
source_repo: kreftamarcio/q1-agent-stack@d2a5c2ad5635787568f419a5eac0d6ddc1995f2b:.agents/skills/q1-agent-stack/modules/integration-webhook-hmac-sha256-signature-verifier/SKILL.md
license: MIT
---

# Integration Webhook Hmac Sha256 Signature Verifier

Valida a integridade e autenticidade de webhooks recebidos comparando o hash assinado com a chave secreta compartilhada em tempo constante, assegurando tolerância estrita de timestamp para impedir ataques de repetição.

## 1. Gatilhos de Ativação & Recusa
- **Quando Usar:** Recepção de notificações de pagamento, eventos de esteira de CI/CD, gatilhos de plataformas SaaS e integrações externas críticas.
- **Quando Recusar:** Chamadas internas protegidas por redes privadas mTLS sem passagem por internet pública.

## 2. Contrato de Entrada e Saída (TypeScript / Zod)
```typescript
import { z } from "zod";

export const IntegrationWebhookHmacSha256SignatureVerifierInputSchema = z.object({
  rawPayload: z.string(),
  receivedSignature: z.string(),
  secretKey: z.string().min(16),
  timestampHeader: z.number().int(),
  toleranceSeconds: z.number().int().positive().default(300)
}).strict();

export const IntegrationWebhookHmacSha256SignatureVerifierOutputSchema = z.object({
  isValidSignature: z.boolean(),
  signatureVersion: z.string(),
  rejectionReason: z.string().optional()
}).strict();

export type TIntegrationWebhookHmacSha256SignatureVerifierInput = z.infer<typeof IntegrationWebhookHmacSha256SignatureVerifierInputSchema>;
export type TIntegrationWebhookHmacSha256SignatureVerifierOutput = z.infer<typeof IntegrationWebhookHmacSha256SignatureVerifierOutputSchema>;
```

## 3. Procedimento de Execução & Algoritmo
1. Valida se o timestamp fornecido no cabeçalho encontra-se dentro da janela de tolerância aceitável.
2. Computa a assinatura HMAC-SHA256 sobre a concatenação do timestamp e o corpo bruto do payload.
3. Executa a comparação entre a assinatura computada e a recebida utilizando comparação em tempo constante para mitigar timing attacks.
4. Emite veredito de autenticidade e libera o payload para processamento idempotente.

## 4. Guardrails & Invariantes de Segurança
Nunca utilizar JSON serializado para validar o HMAC; sempre usar o buffer binário ou string bruta recebida na requisição.
