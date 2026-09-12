---
name: integration-cache-control-stale-while-revalidate-handler
description: "Gerenciamento de cache HTTP local respeitando a diretiva stale-while-revalidate e revalidação condicional por ETag."
domain: integration
status: unverified
source_repo: sheenabrantleybfl8f-png/ski@d2a5c2ad5635787568f419a5eac0d6ddc1995f2b:.agents/skills/q1-agent-stack/modules/integration-cache-control-stale-while-revalidate-handler/SKILL.md
license: MIT
---

# Integration Cache Control Stale While Revalidate Handler

Serve respostas em cache imediatamente mesmo que ligeiramente defasadas para maximizar velocidade, enquanto dispara revalidação condicional em segundo plano com cabeçalhos If-None-Match para atualizar o conteúdo.

## 1. Gatilhos de Ativação & Recusa
- **Quando Usar:** Aplicações de alto tráfego com tolerância a consistência eventual em dados semi-estáticos de catálogo ou perfil.
- **Quando Recusar:** Endpoints financeiros, cotações de câmbio críticas ou dados pessoais que exijam consistência estrita imediata.

## 2. Contrato de Entrada e Saída (TypeScript / Zod)
```typescript
import { z } from "zod";

export const IntegrationCacheControlStaleWhileRevalidateHandlerInputSchema = z.object({
  cachedResponseMetadata: z.object({
    body: z.unknown(),
    etag: z.string().optional(),
    cachedAtTimestamp: z.number().int(),
    maxAgeSeconds: z.number().int().positive(),
    staleWhileRevalidateSeconds: z.number().int().positive()
  })
}).strict();

export const IntegrationCacheControlStaleWhileRevalidateHandlerOutputSchema = z.object({
  servedResponse: z.unknown(),
  needsBackgroundRevalidation: z.boolean(),
  isCacheFresh: z.boolean()
}).strict();

export type TIntegrationCacheControlStaleWhileRevalidateHandlerInput = z.infer<typeof IntegrationCacheControlStaleWhileRevalidateHandlerInputSchema>;
export type TIntegrationCacheControlStaleWhileRevalidateHandlerOutput = z.infer<typeof IntegrationCacheControlStaleWhileRevalidateHandlerOutputSchema>;
```

## 3. Procedimento de Execução & Algoritmo
1. Compara a idade do registro em cache com o tempo de expiração primário (max-age).
2. Se o registro estiver fresco, serve os dados diretamente sem qualquer ação de rede adicional.
3. Se estiver defasado mas dentro da janela stale-while-revalidate, serve os dados e agenda requisição de atualização.
4. Se estiver expirado além da margem de tolerância, bloqueia e aguarda resposta fresca do servidor de origem.

## 4. Guardrails & Invariantes de Segurança
Nunca armazenar respostas em cache se os cabeçalhos Cache-Control contiverem a diretiva 'no-store' ou 'private'.
