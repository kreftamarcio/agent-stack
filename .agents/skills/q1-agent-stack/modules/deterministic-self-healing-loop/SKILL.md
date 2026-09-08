---
name: deterministic-self-healing-loop
description: Automated replayable runtime telemetry with AST-level mutation rollback, micro-patching under strict 3-attempt circuit breakers.
category: "Evals, Testing & Quality"
---

# Q1 Frontier Skill: Deterministic Self-Healing Loop

## 1. Visão Geral
A skill **Deterministic Self-Healing Loop** transforma falhas de runtime e quebras de pipeline em reparos estruturados autônomos. Em vez de adivinhar correções por tentativa e erro, o agente analisa a árvore sintática abstrata (AST) do erro, isola o diff minimalista e valida a correção contra a suíte de testes antes de persistir alterações.

## 2. Invariantes do Loop de Auto-Cura
1. **Rollback Automático Instantâneo:**
   - Se uma mutação introduzir novos erros de lint ou quebrar testes existentes, o workspace é revertido via `git restore` imediatamente.
2. **Micro-Patching Cirúrgico:**
   - Proibido reescrever arquivos inteiros para consertar erros pontuais. Somente o chunk estritamente necessário é modificado.
3. **Limite Estrito de 3 Tentativas:**
   - `maxAttempts = 3`. Se a terceira tentativa falhar, o loop ativa o circuit breaker e emite relatório forense detalhado.
4. **Garantia de Não-Regressão:**
   - Nenhuma correção é aceita sem a reexecução completa de todos os testes previamente verdes.

## 3. Contratos de I/O (TypeScript / Zod)
```typescript
import { z } from "zod";

export const SelfHealingIncidentSchema = z.object({
  incidentId: z.string().uuid(),
  failingCommand: z.string(),
  errorMessage: z.string(),
  stackTrace: z.string().optional(),
  targetFiles: z.array(z.string()),
  attemptCount: z.number().int().min(1).max(3),
});

export const SelfHealingResolutionSchema = z.object({
  incidentId: z.string().uuid(),
  resolved: z.boolean(),
  patchDiff: z.string(),
  testSuitePassed: z.literal(true),
  attemptsUsed: z.number().int().min(1).max(3),
  forensicReportHash: z.string().length(64),
});
```

## 4. Triggers de Ativação & Roteamento Específico
- **Gatilho de Ativação:** Falhas de compilação TypeScript, quebras de testes em CI/CD ou exceções de runtime detectadas pelo debugger.
- **Roteamento:** Invocado pelo `SemanticRouter` quando o pipeline reportar status `error` ou `test_failure`.

## Validação da skill
1. Erro em runtime dispara rollback de mutação a nível de AST com preservação de estado.
2. Circuit breaker estrito bloqueia execução após teto de 3 tentativas consecutivas.
3. Telemetria reproduzível gera teste automatizado de regressão determinístico.
