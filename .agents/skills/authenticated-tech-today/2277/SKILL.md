---
name: 2277
description: Habilidade técnica canônica e autenticada para systematic, cobrindo quality_testing_verification com garantias de execução determinística, contratos estritos Zod e blindagem anti-alucinação.
domain: quality
category: QUALITY_TESTING_VERIFICATION
---

# 🧠 systematic

## 1. Visão Geral e Propósito
Esta habilidade estabelece os procedimentos canônicos para **systematic** no ecossistema de engenharia avançada. Implementada com foco em invariantes determinísticos, idempotência e observabilidade ponta a ponta.

- **Domínio Canônico:** `quality`
- **Área Tecnológica:** `QUALITY_TESTING_VERIFICATION`
- **Fonte Primária Indexada (Últimas 24h):** [https://github.com/obra/superpowers/issues/2277](https://github.com/obra/superpowers/issues/2277)
- **Resumo Técnico:** Claude Opus 5 ( claude-opus-5 ) for the vendoring, Claude Fable 5.1 ( claude-fable-5-1 ) for this report ... agent that lists or greps the directory while doing ...

## 2. Quando Usar (Triggers Positivos)
- Ative para arquitetar, implementar ou auditar soluções relativas a systematic.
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
npx tsx scripts/execute-2277.ts --evidence=true

# 3. Auditoria estrutural e segurança
npm audit --audit-level=high
```

## 5. Contratos Estritos e Invariantes Zod
```typescript
import { z } from "zod";

export const 2277_InputSchema = z.object({
  taskId: z.string().min(1),
  evidenceRequired: z.literal(true),
  payload: z.record(z.any()),
  timestamp: z.string().datetime(),
}).strict();

export const 2277_OutputSchema = z.object({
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
