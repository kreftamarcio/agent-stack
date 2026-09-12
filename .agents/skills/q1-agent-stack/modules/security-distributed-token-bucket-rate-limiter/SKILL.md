---
name: security-distributed-token-bucket-rate-limiter
description: "Limitador de taxa distribuído atômico baseado em token bucket com penalização progressiva de IP para contenção de ataques DoS."
domain: security
status: unverified
source_repo: sheenabrantleybfl8f-png/ski@50ae231449512c7f011311ee9484f270627ac8ef:.agents/skills/q1-agent-stack/modules/security-distributed-token-bucket-rate-limiter/SKILL.md
license: MIT
---

# Security Distributed Token Bucket Rate Limiter

Implementa controle de taxa em nível de milissegundo através de scripts Lua atômicos em cache distribuído, bloqueando requisições abusivas.

## 1. Gatilhos de Ativação & Recusa
- **Quando Usar:** Gateways de API, endpoints de autenticação, recuperação de senhas e checkout de alta concorrência.
- **Quando Recusar:** Operações de batch assíncronas internas com tráfego controlado via filas persistentes.

## 2. Contrato de Entrada e Saída (TypeScript / Zod)
```typescript
import { z } from "zod";

export const SecurityDistributedTokenBucketRateLimiterInputSchema = z.object({
  clientIdentifier: z.string(),
  bucketCapacity: z.number().int().positive().default(100),
  refillRatePerSec: z.number().positive().default(10),
  requestedTokens: z.number().int().positive().default(1)
}).strict();

export const SecurityDistributedTokenBucketRateLimiterOutputSchema = z.object({
  isAllowed: z.boolean(),
  remainingTokens: z.number().nonnegative(),
  retryAfterSeconds: z.number().nonnegative(),
  penaltyLevel: z.enum(["NONE", "THROTTLED", "BLOCKED"])

}).strict();

export type TSecurityDistributedTokenBucketRateLimiterInput = z.infer<typeof SecurityDistributedTokenBucketRateLimiterInputSchema>;
export type TSecurityDistributedTokenBucketRateLimiterOutput = z.infer<typeof SecurityDistributedTokenBucketRateLimiterOutputSchema>;
```

## 3. Procedimento de Execução & Algoritmo
1. Identifica a chave do cliente combinando IP e fingerprint criptográfico.
2. Executa comando Lua atômico calculando tokens acumulados com base no tempo decorrido desde a última requisição.
3. Se tokens disponíveis >= tokens solicitados, debita os tokens e permite a requisição.
4. Caso contrário, calcula o tempo exato de espera (Retry-After) e incrementa o nível de penalidade.

## 4. Guardrails & Invariantes de Segurança
A verificação e débito de tokens devem ocorrer em transação atômica única para evitar race conditions.
