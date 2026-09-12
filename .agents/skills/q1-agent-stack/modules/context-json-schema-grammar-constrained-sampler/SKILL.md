---
name: context-json-schema-grammar-constrained-sampler
description: "Amostragem guiada por gramática que força a saída do LLM a conformar estritamente com schemas JSON."
domain: context
status: unverified
source_repo: sheenabrantleybfl8f-png/ski@ce3c5c2a386bafedd05ab1500a5a18ed8aed3a18:.agents/skills/q1-agent-stack/modules/context-json-schema-grammar-constrained-sampler/SKILL.md
license: MIT
---

# Context Json Schema Grammar Constrained Sampler

Intervém na amostragem de logits do modelo token a token através de uma gramática BNF derivada de schema Zod, tornando impossível a geração de JSON malformado.

## 1. Gatilhos de Ativação & Recusa
- **Quando Usar:** Extração estruturada de dados, chamadas de ferramentas automatizadas e saídas de pipelines em modo produção.
- **Quando Recusar:** Geração livre de texto conversacional ou redação de prosa aberta sem formato rígido.

## 2. Contrato de Entrada e Saída (TypeScript / Zod)
```typescript
import { z } from "zod";

export const ContextJsonSchemaGrammarConstrainedSamplerInputSchema = z.object({
  targetJsonSchema: z.record(z.any()),
  sampleTemperature: z.number().min(0).max(1).default(0.0)
}).strict();

export const ContextJsonSchemaGrammarConstrainedSamplerOutputSchema = z.object({
  grammarDefinitionBnf: z.string(),
  isDeterministicConstraintEnforced: z.literal(true),
  grammarCompiledSuccessfully: z.boolean()
}).strict();

export type TContextJsonSchemaGrammarConstrainedSamplerInput = z.infer<typeof ContextJsonSchemaGrammarConstrainedSamplerInputSchema>;
export type TContextJsonSchemaGrammarConstrainedSamplerOutput = z.infer<typeof ContextJsonSchemaGrammarConstrainedSamplerOutputSchema>;
```

## 3. Procedimento de Execução & Algoritmo
1. Analisa o schema JSON compilado extraindo propriedades, tipos requeridos e restrições de enums.
2. Constrói a gramática BNF equivalente delimitando os tokens válidos para cada estado de parsing JSON.
3. Mascara logits de tokens inválidos na camada de decodificação forçando a transição correta de estados.
4. Garante que 100% das saídas sejam válidas perante o validador JSON sem necessidade de retentativas.

## 4. Guardrails & Invariantes de Segurança
O schema não deve conter referências circulares infinitas que impeçam a compilação determinística da gramática.
