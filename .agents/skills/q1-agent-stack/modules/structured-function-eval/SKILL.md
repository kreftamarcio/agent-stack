---
name: structured-function-eval
description: Habilidade técnica canônica e autenticada para Structured Function Evaluation, cobrindo quality_testing_verification com garantias de execução determinística, contratos estritos Zod e blindagem anti-alucinação.
domain: quality
category: QUALITY_TESTING_VERIFICATION
---

# 🧠 Structured Function Evaluation

## 1. Visão Geral e Propósito
Esta habilidade estabelece os procedimentos canônicos para **Structured Function Evaluation** no ecossistema de engenharia avançada. Implementada com foco em invariantes determinísticos, idempotência e observabilidade ponta a ponta.

- **Domínio Canônico:** `quality`
- **Área Tecnológica:** `QUALITY_TESTING_VERIFICATION`
- **Fonte Primária Indexada (Últimas 24h):** [https://raw.githubusercontent.com/NousResearch/hermes-agent/main/skills/function-eval/SKILL.md](https://raw.githubusercontent.com/NousResearch/hermes-agent/main/skills/function-eval/SKILL.md)
- **Resumo Técnico:** Habilidade técnica de classe mundial em QUALITY_TESTING_VERIFICATION

## 2. Quando Usar (Triggers Positivos)
- Ative para arquitetar, implementar ou auditar soluções relativas a Structured Function Evaluation.
- Aplique em fluxos que exigem conformidade estrita com contratos Zod e rastreabilidade total.
- Utilize em pipelines de integração contínua (CI/CD) e orquestração de agentes autônomos.

## 3. Quando NÃO Usar (Anti-Hallucination Boundaries)
- **NÃO use** para tarefas fora do escopo estrito de QUALITY_TESTING_VERIFICATION.
- **NÃO use** quando não houver evidências verificáveis ou fontes primárias de execução.
- Evite invocar se o ambiente de execução não possuir as credenciais ou ferramentas necessárias.

## 4. Procedimentos e Comandos Executáveis
```bash
# 1. Verificação de ambiente e dependências
node --version
npm run typecheck

# 2. Execução determinística do módulo
npx tsx scripts/execute-structured-function-eval.ts --evidence=true

# 3. Auditoria estrutural e segurança
npm audit --audit-level=high
```

## 5. Contratos Estritos e Invariantes Zod
```typescript
import { z } from "zod";

export const structured_function_eval_InputSchema = z.object({
  taskId: z.string().min(1),
  evidenceRequired: z.literal(true),
  payload: z.record(z.any()),
  timestamp: z.string().datetime(),
}).strict();

export const structured_function_eval_OutputSchema = z.object({
  success: z.boolean(),
  executionHash: z.string().length(64),
  metrics: z.record(z.number()),
  logs: z.array(z.string()),
}).strict();
```

## 6. Circuit Breaker & Resiliência
- **Teto de Retentativas:** Máximo de 3 tentativas com backoff exponencial (1s, 2s, 4s).
- **Timeout Máximo:** 120.000ms com cancelamento gracioso via AbortSignal.
- **Fail-Closed:** Qualquer violação de contrato resulta em interrupção imediata sem efeitos colaterais.
