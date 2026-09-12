---
name: quality-property-based-testing-fastcheck
description: "Geração automatizada de centenas de casos de teste pseudo-aleatórios com encolhimento (shrink) para encontrar casos de borda."
domain: quality
status: unverified
source_repo: sheenabrantleybfl8f-png/ski@01bf1d9429af47e19301926412b9672b1ba8a751:.agents/skills/q1-agent-stack/modules/quality-property-based-testing-fastcheck/SKILL.md
license: MIT
---

# Quality Property Based Testing Fastcheck

Implementa testes baseados em propriedades matemáticas e invariantes de sistema utilizando geradores determinísticos com capacidade de isolar o menor caso reproduzível de falha.

## 1. Gatilhos de Ativação & Recusa
- **Quando Usar:** Funções puras complexas, algoritmos de compressão, parsers, validadores de esquemas e serializadores.
- **Quando Recusar:** Rotinas com efeitos colaterais de rede não isoladas ou sistemas sem determinismo algorítmico.

## 2. Contrato de Entrada e Saída (TypeScript / Zod)
```typescript
import { z } from "zod";

export const QualityPropertyBasedTestingFastcheckInputSchema = z.object({
  propertyDefinition: z.string(),
  generatorRanges: z.record(z.object({ min: z.number(), max: z.number() })),
  sampleIterations: z.number().int().positive().default(100)
}).strict();

export const QualityPropertyBasedTestingFastcheckOutputSchema = z.object({
  passed: z.boolean(),
  falsifiedCase: z.unknown().optional(),
  shrunkMinimalCounterexample: z.unknown().optional(),
  iterationsCount: z.number().int().positive()
}).strict();

export type TQualityPropertyBasedTestingFastcheckInput = z.infer<typeof QualityPropertyBasedTestingFastcheckInputSchema>;
export type TQualityPropertyBasedTestingFastcheckOutput = z.infer<typeof QualityPropertyBasedTestingFastcheckOutputSchema>;
```

## 3. Procedimento de Execução & Algoritmo
1. Define o invariante lógico universal que a função deve satisfazer para qualquer entrada válida.
2. Configura os geradores de tipos arbitrários fornecendo entradas estocásticas uniformemente distribuídas.
3. Executa a propriedade em laço com até N iterações monitorando asserções.
4. Ao detectar falha, ativa o algoritmo de encolhimento sucessivo encontrando o contraexemplo mínimo.

## 4. Guardrails & Invariantes de Segurança
Definir teto de tempo para execução das iterações prevenindo estouro de timeout do test runner.
