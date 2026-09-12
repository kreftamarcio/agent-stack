---
name: security-web-cache-poisoning-shield
description: "Identificação e normalização de entradas HTTP não-chaveadas que possam contaminar respostas cacheadas de proxies e CDNs."
domain: security
status: unverified
source_repo: kreftamarcio/q1-agent-stack@50ae231449512c7f011311ee9484f270627ac8ef:.agents/skills/q1-agent-stack/modules/security-web-cache-poisoning-shield/SKILL.md
license: MIT
---

# Security Web Cache Poisoning Shield

Inspeciona cabeçalhos que normalmente não compõem a chave de cache (X-Forwarded-Host, X-Original-URL, Fastly-Host) evitando poluição de cache web.

## 1. Gatilhos de Ativação & Recusa
- **Quando Usar:** Configuração de regras de cache em CDNs (Cloudflare, Fastly, CloudFront) e proxies reversos da aplicação.
- **Quando Recusar:** Respostas com cabeçalho Cache-Control: no-store ou conteúdo privado dinâmico não cacheável.

## 2. Contrato de Entrada e Saída (TypeScript / Zod)
```typescript
import { z } from "zod";

export const SecurityWebCachePoisoningShieldInputSchema = z.object({
  requestHeaders: z.record(z.string()),
  cacheKeyComponents: z.array(z.string()),
  targetUri: z.string().url()
}).strict();

export const SecurityWebCachePoisoningShieldOutputSchema = z.object({
  isCachePoisoningRisk: z.boolean(),
  unkeyedSuspiciousHeaders: z.array(z.string()),
  recommendedCacheAction: z.enum(["BYPASS_CACHE", "NORMALIZE_AND_CACHE", "SERVE_PUBLIC"])

}).strict();

export type TSecurityWebCachePoisoningShieldInput = z.infer<typeof SecurityWebCachePoisoningShieldInputSchema>;
export type TSecurityWebCachePoisoningShieldOutput = z.infer<typeof SecurityWebCachePoisoningShieldOutputSchema>;
```

## 3. Procedimento de Execução & Algoritmo
1. Extrai todos os cabeçalhos presentes na requisição HTTP recebida pela CDN.
2. Identifica cabeçalhos que influenciam a renderização da resposta mas que estão ausentes na chave de cache (unkeyed headers).
3. Se detectar injeção de host ou portas estranhas em cabeçalhos de encaminhamento, desativa o cacheamento da resposta.
4. Garante que qualquer resposta condicionada por cabeçalhos não-chaveados seja marcada com Cache-Control: private, no-cache.

## 4. Guardrails & Invariantes de Segurança
Proibido incluir respostas em caches públicos compartilhados se o conteúdo refletir cabeçalhos não presentes na chave de cache.
