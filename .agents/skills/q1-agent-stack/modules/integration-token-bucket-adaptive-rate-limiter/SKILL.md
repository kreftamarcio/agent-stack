---
name: integration-token-bucket-adaptive-rate-limiter
description: "Limitador adaptativo de taxa por algoritmo de balde de tokens com ajuste dinâmico em respostas HTTP 429."
domain: integration
status: unverified
source_repo: sheenabrantleybfl8f-png/ski@d2a5c2ad5635787568f419a5eac0d6ddc1995f2b:.agents/skills/q1-agent-stack/modules/integration-token-bucket-adaptive-rate-limiter/SKILL.md
license: MIT
---

# Integration Token Bucket Adaptive Rate Limiter

Regula o fluxo de requisições de saída por meio de vazão contínua de tokens, diminuindo automaticamente a taxa de emissão quando o servidor remoto devolve cabeçalhos Retry-After ou respostas de sobrecarga.

## 1. Gatilhos de Ativação & Recusa
- **Quando Usar:** Scrapers, webhooks de envio em massa, clientes de APIs de LLM e sincronização de dados volumosos.
- **Quando Recusar:** Aplicações cliente em tempo real com baixa cadência de requisições esporádicas.

## 2. Contrato de Entrada e Saída (TypeScript / Zod)
```typescript
import { z } from "zod";

export const IntegrationTokenBucketAdaptiveRateLimiterInputSchema = z.object({
  capacity: z.number().int().positive(),
  refillRatePerSecond: z.number().positive(),
  currentTokens: z.number().min(0),
  last429BackoffSeconds: z.number().nonnegative().optional()
}).strict();

export const IntegrationTokenBucketAdaptiveRateLimiterOutputSchema = z.object({
  allowRequest: z.boolean(),
  remainingTokens: z.number().nonnegative(),
  waitDurationMs: z.number().int().nonnegative()
}).strict();

export type TIntegrationTokenBucketAdaptiveRateLimiterInput = z.infer<typeof IntegrationTokenBucketAdaptiveRateLimiterInputSchema>;
export type TIntegrationTokenBucketAdaptiveRateLimiterOutput = z.infer<typeof IntegrationTokenBucketAdaptiveRateLimiterOutputSchema>;
```

## 3. Procedimento de Execução & Algoritmo
1. Reabastece o balde de tokens proporcionalmente ao tempo transcorrido desde o último reabastecimento.
2. Verifica se há penalidade ativa decorrente de resposta HTTP 429 anterior e ajusta a taxa se necessário.
3. Se houver tokens disponíveis, deduz a cota da requisição e autoriza o disparo imediato.
4. Se o balde estiver vazio, calcula o tempo exato de espera até a disponibilidade do próximo token.

## 4. Guardrails & Invariantes de Segurança
Respeitar rigorosamente o cabeçalho Retry-After retornado pela API remota sobrepondo o cálculo local.
