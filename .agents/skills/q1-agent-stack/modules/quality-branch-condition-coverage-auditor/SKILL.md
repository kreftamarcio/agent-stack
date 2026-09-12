---
name: quality-branch-condition-coverage-auditor
description: "Medição de cobertura de código por ramo e condição (MC/DC) além da simples contagem de linhas executadas."
domain: quality
status: unverified
source_repo: sheenabrantleybfl8f-png/ski@01bf1d9429af47e19301926412b9672b1ba8a751:.agents/skills/q1-agent-stack/modules/quality-branch-condition-coverage-auditor/SKILL.md
license: MIT
---

# Quality Branch Condition Coverage Auditor

Analisa se cada condição booleana em estruturas de controle influenciou de forma independente o resultado final da decisão, garantindo que ramificações complexas sejam de fato testadas.

## 1. Gatilhos de Ativação & Recusa
- **Quando Usar:** Módulos críticos de autorização, lógica fiscal, validação de segurança e regras de negócio de alta sensibilidade.
- **Quando Recusar:** Scripts utilitários descartáveis ou componentes puramente visuais sem lógica condicional.

## 2. Contrato de Entrada e Saída (TypeScript / Zod)
```typescript
import { z } from "zod";

export const QualityBranchConditionCoverageAuditorInputSchema = z.object({
  coverageLcovPath: z.string(),
  minimumBranchCoveragePercent: z.number().min(0).max(100).default(85)
}).strict();

export const QualityBranchConditionCoverageAuditorOutputSchema = z.object({
  overallBranchCoveragePercent: z.number().min(0).max(100),
  uncoveredDecisionBranches: z.array(z.object({ file: z.string(), line: z.number(), branchId: z.number() })),
  isApproved: z.boolean()
}).strict();

export type TQualityBranchConditionCoverageAuditorInput = z.infer<typeof QualityBranchConditionCoverageAuditorInputSchema>;
export type TQualityBranchConditionCoverageAuditorOutput = z.infer<typeof QualityBranchConditionCoverageAuditorOutputSchema>;
```

## 3. Procedimento de Execução & Algoritmo
1. Processa os arquivos de instrumentação de cobertura gerados pelo motor de testes.
2. Identifica todas as instruções de decisão contendo múltiplos operadores lógicos.
3. Verifica quais combinações de verdadeiro e falso foram exercitadas pela suíte.
4. Aponta os ramos não cobertos gerando templates de casos de teste faltantes.

## 4. Guardrails & Invariantes de Segurança
Proibir aprovação de PR em código de segurança com cobertura de ramos inferior ao teto estabelecido.
