---
name: quality-boundary-value-analysis-edge-case-generator
description: "Geração automatizada de casos de teste para partições de equivalência e valores extremos de fronteira."
domain: quality
status: unverified
source_repo: kreftamarcio/q1-agent-stack@01bf1d9429af47e19301926412b9672b1ba8a751:.agents/skills/q1-agent-stack/modules/quality-boundary-value-analysis-edge-case-generator/SKILL.md
license: MIT
---

# Quality Boundary Value Analysis Edge Case Generator

Analisa intervalos numéricos, limites de coleções e restrições de string em contratos gerando casos de teste para os limites mínimo, mínimo-1, mínimo+1, máximo-1, máximo e máximo+1.

## 1. Gatilhos de Ativação & Recusa
- **Quando Usar:** Validação de formulários, processamento financeiro, regras de parcelamento e restrições de paginação.
- **Quando Recusar:** Validações de texto livre sem restrições de formato ou tamanho.

## 2. Contrato de Entrada e Saída (TypeScript / Zod)
```typescript
import { z } from "zod";

export const QualityBoundaryValueAnalysisEdgeCaseGeneratorInputSchema = z.object({
  boundarySpecification: z.object({
    fieldName: z.string(),
    type: z.enum(["INTEGER", "FLOAT", "STRING_LENGTH", "COLLECTION_SIZE"]),
    minVal: z.number(),
    maxVal: z.number()
  })
}).strict();

export const QualityBoundaryValueAnalysisEdgeCaseGeneratorOutputSchema = z.object({
  generatedBoundaryPayloads: z.array(z.object({
    boundaryType: z.string(),
    testValue: z.unknown(),
    expectedValid: z.boolean()
  }))
}).strict();

export type TQualityBoundaryValueAnalysisEdgeCaseGeneratorInput = z.infer<typeof QualityBoundaryValueAnalysisEdgeCaseGeneratorInputSchema>;
export type TQualityBoundaryValueAnalysisEdgeCaseGeneratorOutput = z.infer<typeof QualityBoundaryValueAnalysisEdgeCaseGeneratorOutputSchema>;
```

## 3. Procedimento de Execução & Algoritmo
1. Lê os limites mínimos e máximos permitidos na especificação de contrato do campo.
2. Computa os seis pontos cardeais de fronteira para cada intervalo numérico ou de comprimento.
3. Associa a cada ponto gerado a expectativa de aprovação ou recusa pelo validador.
4. Exporta a suíte de testes de fronteira formatada para execução parametrizada no runner.

## 4. Guardrails & Invariantes de Segurança
Cobrir obrigatoriamente os valores zero, negativos e limites de precisão de ponto flutuante.
