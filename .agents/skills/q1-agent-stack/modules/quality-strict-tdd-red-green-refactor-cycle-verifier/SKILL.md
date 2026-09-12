---
name: quality-strict-tdd-red-green-refactor-cycle-verifier
description: "Verificação automatizada do ciclo de Desenvolvimento Guiado por Testes (TDD) com comprovação de fase RED."
domain: quality
status: unverified
source_repo: sheenabrantleybfl8f-png/ski@01bf1d9429af47e19301926412b9672b1ba8a751:.agents/skills/q1-agent-stack/modules/quality-strict-tdd-red-green-refactor-cycle-verifier/SKILL.md
license: MIT
---

# Quality Strict Tdd Red Green Refactor Cycle Verifier

Assegura a disciplina de TDD verificando no histórico git ou na execução que um teste automatizado falhou comprovadamente antes da escrita do código de implementação que o fez passar.

## 1. Gatilhos de Ativação & Recusa
- **Quando Usar:** Projetos de alta criticidade com exigência de teste que reproduza a falha antes da correção.
- **Quando Recusar:** Tarefas de simples atualização de documentação ou configurações estáticas sem código executável.

## 2. Contrato de Entrada e Saída (TypeScript / Zod)
```typescript
import { z } from "zod";

export const QualityStrictTddRedGreenRefactorCycleVerifierInputSchema = z.object({
  redCommitHash: z.string(),
  greenCommitHash: z.string(),
  testedFeatureName: z.string()
}).strict();

export const QualityStrictTddRedGreenRefactorCycleVerifierOutputSchema = z.object({
  cycleProven: z.boolean(),
  redTestFailureConfirmed: z.boolean(),
  greenTestPassConfirmed: z.boolean(),
  evidenceLog: z.string()
}).strict();

export type TQualityStrictTddRedGreenRefactorCycleVerifierInput = z.infer<typeof QualityStrictTddRedGreenRefactorCycleVerifierInputSchema>;
export type TQualityStrictTddRedGreenRefactorCycleVerifierOutput = z.infer<typeof QualityStrictTddRedGreenRefactorCycleVerifierOutputSchema>;
```

## 3. Procedimento de Execução & Algoritmo
1. Inspeciona o commit da fase RED e executa a suíte de testes comprovando que a asserção falha pelo motivo correto.
2. Inspeciona o commit da fase GREEN verificando que a implementação adicionada fez o teste passar sem quebrar outros.
3. Confirma que a fase de refatoração preservou o status verde dos testes.
4. Emite o selo de comprovação de TDD auditável no relatório de entrega.

## 4. Guardrails & Invariantes de Segurança
Proibir aceitação de correções de bugs sem teste de regressão comprovadamente vermelho no histórico prévio.
