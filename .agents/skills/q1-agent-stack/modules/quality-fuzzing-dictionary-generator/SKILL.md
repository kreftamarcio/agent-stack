---
name: quality-fuzzing-dictionary-generator
description: "Geração especializada de dicionários de fuzzing com caracteres unicode raros, payloads de estouro e delimitadores."
domain: quality
status: unverified
source_repo: sheenabrantleybfl8f-png/ski@01bf1d9429af47e19301926412b9672b1ba8a751:.agents/skills/q1-agent-stack/modules/quality-fuzzing-dictionary-generator/SKILL.md
license: MIT
---

# Quality Fuzzing Dictionary Generator

Cria dicionários customizados contendo sequências de escape, homóglifos, null bytes e valores numéricos limites para aumentar a cobertura de caminhos em analisadores léxicos.

## 1. Gatilhos de Ativação & Recusa
- **Quando Usar:** Testes de robustez de parsers binários, decodificadores de protocolos, validadores de URL e interpretadores.
- **Quando Recusar:** Sistemas protegidos exclusivamente por WAF externo onde o teste interno unitário é desnecessário.

## 2. Contrato de Entrada e Saída (TypeScript / Zod)
```typescript
import { z } from "zod";

export const QualityFuzzingDictionaryGeneratorInputSchema = z.object({
  targetGrammarType: z.enum(["JSON", "XML", "URL_PARAM", "BINARY_BUFFER", "CLI_ARG"]),
  dictionarySize: z.number().int().positive().default(50)
}).strict();

export const QualityFuzzingDictionaryGeneratorOutputSchema = z.object({
  dictionaryEntries: z.array(z.string()),
  edgeCategoriesCovered: z.array(z.string()),
  totalCorpusBytes: z.number().int().positive()
}).strict();

export type TQualityFuzzingDictionaryGeneratorInput = z.infer<typeof QualityFuzzingDictionaryGeneratorInputSchema>;
export type TQualityFuzzingDictionaryGeneratorOutput = z.infer<typeof QualityFuzzingDictionaryGeneratorOutputSchema>;
```

## 3. Procedimento de Execução & Algoritmo
1. Mapeia a gramática de entrada identificando caracteres delimitadores e regras de escape.
2. Compila uma lista de payloads sintéticos com limites numéricos (INT_MAX, overflows) e formatos de codificação anômalos.
3. Formata as entradas em dicionário compatível com motores de fuzzing modernos.
4. Remove duplicatas e ordena por relevância de quebra estrutural.

## 4. Guardrails & Invariantes de Segurança
Isolar a execução do parser testado em processo com limites de memória rígidos (ulimit).
