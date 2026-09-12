---
name: integration-json-ld-semantic-graph-extractor
description: "Extração e normalização de nós de grafos semânticos JSON-LD embutidos em respostas de API ou páginas web."
domain: integration
status: unverified
source_repo: sheenabrantleybfl8f-png/ski@d2a5c2ad5635787568f419a5eac0d6ddc1995f2b:.agents/skills/q1-agent-stack/modules/integration-json-ld-semantic-graph-extractor/SKILL.md
license: MIT
---

# Integration Json Ld Semantic Graph Extractor

Processa payloads JSON-LD estruturados resolvendo contextos (@context), identificadores de tipo (@type) e nós de relacionamento para converter representações de dados corporativos em grafos de conhecimento padronizados.

## 1. Gatilhos de Ativação & Recusa
- **Quando Usar:** Ingestão de dados de fornecedores que publicam catálogos de produtos e entidades estruturadas no padrão Schema.org.
- **Quando Recusar:** Pipelines de dados focados puramente em matrizes numéricas tabulares simples sem anotação semântica.

## 2. Contrato de Entrada e Saída (TypeScript / Zod)
```typescript
import { z } from "zod";

export const IntegrationJsonLdSemanticGraphExtractorInputSchema = z.object({
  rawJsonLdString: z.string(),
  targetEntityType: z.string().default('Product')
}).strict();

export const IntegrationJsonLdSemanticGraphExtractorOutputSchema = z.object({
  extractedNodesCount: z.number().int().nonnegative(),
  normalizedGraphNodes: z.array(z.record(z.unknown())),
  isContextResolved: z.boolean()
}).strict();

export type TIntegrationJsonLdSemanticGraphExtractorInput = z.infer<typeof IntegrationJsonLdSemanticGraphExtractorInputSchema>;
export type TIntegrationJsonLdSemanticGraphExtractorOutput = z.infer<typeof IntegrationJsonLdSemanticGraphExtractorOutputSchema>;
```

## 3. Procedimento de Execução & Algoritmo
1. Executa o parsing do documento JSON-LD validando a presença de anotações semânticas canônicas.
2. Expande o documento resolvendo prefixos de vocabulário declarados no objeto de contexto.
3. Aplica algoritmo de achatamento (flattening) agrupando entidades por seus respectivos nós primários.
4. Filtra e entrega os nós correspondentes ao tipo de entidade corporativa solicitado.

## 4. Guardrails & Invariantes de Segurança
Validar os nós contra schemas estritos para impedir que metadados malformados corrompam o grafo de conhecimento.
