---
name: mlops-model-card-automated-generator
description: "Geração automatizada de Model Cards técnicos e éticos a partir de metadados extraídos de runs de treinamento e validação."
domain: mlops
status: unverified
source_repo: sheenabrantleybfl8f-png/ski@1b359a22266ee4cbd73ae6c7d288d726b172d417:.agents/skills/q1-agent-stack/modules/mlops-model-card-automated-generator/SKILL.md
license: MIT
---

# Mlops Model Card Automated Generator

Compila detalhes de arquitetura, métricas de avaliação, limitações declaradas, viéses conhecidos e casos de recusa em Markdown padronizado.

## 1. Gatilhos de Ativação & Recusa
- **Quando Usar:** Documentação e governança de novos modelos promovidos no registry da organização.
- **Quando Recusar:** Testes rápidos e protótipos descartáveis.

## 2. Contrato de Entrada e Saída (TypeScript / Zod)
```typescript
import { z } from "zod";

export const MlopsModelCardAutomatedGeneratorInputSchema = z.object({
  modelMetadata: z.object({
    modelId: z.string(),
    architecture: z.string(),
    license: z.string(),
    intendedUse: z.string(),
    limitations: z.array(z.string()),
    metrics: z.record(z.number())
  })
}).strict();

export const MlopsModelCardAutomatedGeneratorOutputSchema = z.object({
  modelCardMarkdown: z.string(),
  isStandardCompliant: z.boolean(),
  generatedAt: z.string().datetime()
}).strict();

export type TMlopsModelCardAutomatedGeneratorInput = z.infer<typeof MlopsModelCardAutomatedGeneratorInputSchema>;
export type TMlopsModelCardAutomatedGeneratorOutput = z.infer<typeof MlopsModelCardAutomatedGeneratorOutputSchema>;
```

## 3. Procedimento de Execução & Algoritmo
1. Extrai métricas e hiperparâmetros diretamente do registrador de experimentos.
2. Preenche as seções obrigatórias de limitações, uso pretendido e usos inadequados.
3. Formata o Model Card em conformidade com o padrão de Mitchell et al.
4. Publica o documento junto ao pacote do modelo.

## 4. Guardrails & Invariantes de Segurança
O Model Card deve conter obrigatoriamente seções explícitas de limitações e casos em que o modelo não deve ser utilizado.
