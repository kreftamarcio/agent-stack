---
name: integration-content-negotiation-header-parser
description: "Resolução rigorosa de cabeçalhos Accept e Content-Type com suporte a pesos de preferência (q-values)."
domain: integration
status: unverified
source_repo: kreftamarcio/q1-agent-stack@d2a5c2ad5635787568f419a5eac0d6ddc1995f2b:.agents/skills/q1-agent-stack/modules/integration-content-negotiation-header-parser/SKILL.md
license: MIT
---

# Integration Content Negotiation Header Parser

Interpreta os cabeçalhos de negociação de conteúdo HTTP enviados pelos clientes, avaliando as preferências de tipo MIME e fatores de qualidade 'q' para selecionar o formato ideal de serialização de dados.

## 1. Gatilhos de Ativação & Recusa
- **Quando Usar:** APIs que fornecem suporte a múltiplos formatos de representação (JSON, XML, CSV, Protobuf, YAML).
- **Quando Recusar:** APIs especializadas com formato fixo exclusivo e sem negociação de tipos.

## 2. Contrato de Entrada e Saída (TypeScript / Zod)
```typescript
import { z } from "zod";

export const IntegrationContentNegotiationHeaderParserInputSchema = z.object({
  acceptHeaderString: z.string(),
  supportedMimeTypes: z.array(z.string()),
  defaultMimeType: z.string().default('application/json')
}).strict();

export const IntegrationContentNegotiationHeaderParserOutputSchema = z.object({
  selectedMimeType: z.string(),
  isExactMatch: z.boolean(),
  isNotAcceptable: z.boolean()
}).strict();

export type TIntegrationContentNegotiationHeaderParserInput = z.infer<typeof IntegrationContentNegotiationHeaderParserInputSchema>;
export type TIntegrationContentNegotiationHeaderParserOutput = z.infer<typeof IntegrationContentNegotiationHeaderParserOutputSchema>;
```

## 3. Procedimento de Execução & Algoritmo
1. Decompõe a string do cabeçalho Accept em lista de tipos com seus respectivos parâmetros de prioridade 'q'.
2. Ordena os tipos pelo fator de qualidade em ordem decrescente respeitando especificidade de curingas (*/*).
3. Cruza os tipos solicitados contra a lista de formatos formalmente suportados pelo serviço.
4. Seleciona o formato de maior preferência mútua ou retorna sinalização de erro HTTP 406 Not Acceptable.

## 4. Guardrails & Invariantes de Segurança
Definir sempre um fallback seguro (application/json) caso o cabeçalho Accept seja omitido ou indique curinga universal.
