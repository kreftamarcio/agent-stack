---
name: integration-rest-hateoas-link-traverser
description: "Navegação segura por hipermídias HATEOAS com resolução de referências de paginação e estados subsequentes."
domain: integration
status: unverified
source_repo: sheenabrantleybfl8f-png/ski@d2a5c2ad5635787568f419a5eac0d6ddc1995f2b:.agents/skills/q1-agent-stack/modules/integration-rest-hateoas-link-traverser/SKILL.md
license: MIT
---

# Integration Rest Hateoas Link Traverser

Consome APIs REST baseadas em hipermídia inspecionando os links semânticos (rel, href) fornecidos no corpo da resposta para orquestrar navegação dinâmica entre páginas de dados sem montagem manual de URLs no cliente.

## 1. Gatilhos de Ativação & Recusa
- **Quando Usar:** Integração com APIs RESTful maduras que implementem controles hipermídia como o nível 3 do modelo de Richardson.
- **Quando Recusar:** APIs RPC ou GraphQL sem suporte a metadados de links semânticos.

## 2. Contrato de Entrada e Saída (TypeScript / Zod)
```typescript
import { z } from "zod";

export const IntegrationRestHateoasLinkTraverserInputSchema = z.object({
  currentResponseEnvelope: z.record(z.unknown()),
  targetRelationRel: z.string().default('next'),
  maxTraversalDepth: z.number().int().positive().default(50)
}).strict();

export const IntegrationRestHateoasLinkTraverserOutputSchema = z.object({
  nextPageUrl: z.string().url().optional(),
  hasMorePages: z.boolean(),
  pagesTraversedCount: z.number().int().positive()
}).strict();

export type TIntegrationRestHateoasLinkTraverserInput = z.infer<typeof IntegrationRestHateoasLinkTraverserInputSchema>;
export type TIntegrationRestHateoasLinkTraverserOutput = z.infer<typeof IntegrationRestHateoasLinkTraverserOutputSchema>;
```

## 3. Procedimento de Execução & Algoritmo
1. Localiza a coleção de links (_links ou links) no envelope de dados recebido da API.
2. Identifica o objeto que corresponda ao valor 'rel' solicitado (como 'next', 'prev' ou 'canonical').
3. Valida se a URL fornecida pertence ao mesmo domínio seguro da API prevenindo redirecionamentos indevidos.
4. Extrai a URL para acionamento da próxima etapa de paginação ou transição de estado da entidade.

## 4. Guardrails & Invariantes de Segurança
Validar a origem e esquema da URL hipermídia recebida para impedir desvios maliciosos de endpoint (SSRF).
