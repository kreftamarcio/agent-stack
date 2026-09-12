---
name: security-header-hardening-evaluator
description: "Auditoria e aplicação de cabeçalhos de resposta HTTP defensivos para proteção de navegação e integridade."
domain: security
status: unverified
source_repo: sheenabrantleybfl8f-png/ski@50ae231449512c7f011311ee9484f270627ac8ef:.agents/skills/q1-agent-stack/modules/security-header-hardening-evaluator/SKILL.md
license: MIT
---

# Security Header Hardening Evaluator

Garante a presença e correta configuração de HSTS com preload, X-Content-Type-Options: nosniff, Referrer-Policy e Permissions-Policy em todas as respostas HTTP.

## 1. Gatilhos de Ativação & Recusa
- **Quando Usar:** Middlewares de segurança de frameworks web (Express, Fastify, Next.js) e proxies reversos.
- **Quando Recusar:** Serviços internos sem interface web ou tráfego HTTP voltado a navegadores.

## 2. Contrato de Entrada e Saída (TypeScript / Zod)
```typescript
import { z } from "zod";

export const SecurityHeaderHardeningEvaluatorInputSchema = z.object({
  responseHeaders: z.record(z.string()),
  isHttpsConnection: z.boolean().default(true)
}).strict();

export const SecurityHeaderHardeningEvaluatorOutputSchema = z.object({
  isHardened: z.boolean(),
  missingHeaders: z.array(z.string()),
  appliedHeaders: z.record(z.string()),
  hardeningScore: z.number().min(0).max(100)
}).strict();

export type TSecurityHeaderHardeningEvaluatorInput = z.infer<typeof SecurityHeaderHardeningEvaluatorInputSchema>;
export type TSecurityHeaderHardeningEvaluatorOutput = z.infer<typeof SecurityHeaderHardeningEvaluatorOutputSchema>;
```

## 3. Procedimento de Execução & Algoritmo
1. Inspeciona o dicionário de cabeçalhos da resposta HTTP.
2. Verifica se Strict-Transport-Security possui max-age >= 31536000 com includeSubDomains e preload.
3. Confirma a presença de X-Content-Type-Options: nosniff para prevenir MIME-sniffing.
4. Adiciona ou substitui cabeçalhos ausentes com as diretivas recomendadas de segurança.

## 4. Guardrails & Invariantes de Segurança
Nunca permitir conexões de produção sem o cabeçalho HSTS configurado para HTTPS.
