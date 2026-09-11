---
name: 6099
description: Habilidade técnica canônica e autenticada para BugWindows skill, cobrindo ai_agents_orchestration com garantias de execução determinística, contratos estritos Zod e blindagem anti-alucinação.
domain: agents
category: AI_AGENTS_ORCHESTRATION
---

# 🧠 BugWindows skill

## 1. Visão Geral e Propósito
Esta habilidade estabelece os procedimentos canônicos para **BugWindows skill** no ecossistema de engenharia avançada. Implementada com foco em invariantes determinísticos, idempotência e observabilidade ponta a ponta.

- **Domínio Canônico:** `agents`
- **Área Tecnológica:** `AI_AGENTS_ORCHESTRATION`
- **Fonte Primária Indexada (Últimas 24h):** [https://github.com/deepseek-ai/deepseek-harness/discussions/6099](https://github.com/deepseek-ai/deepseek-harness/discussions/6099)
- **Resumo Técnico:** ... agent is otherwise idle. Possible fixes / hardening ideas. Any of these would ... A fix that ignores depth-1 directories that do not currently contain a SKILL.md ...

## 2. Quando Usar (Triggers Positivos)
- Ative para arquitetar, implementar ou auditar soluções relativas a BugWindows skill.
- Aplique em fluxos que exigem conformidade estrita com contratos Zod e rastreabilidade total.
- Utilize em pipelines de integração contínua (CI/CD) e orquestração de agentes autônomos.

## 3. Quando NÃO Usar (Anti-Hallucination Boundaries)
- **NÃO use** para tarefas fora do escopo estrito de AI_AGENTS_ORCHESTRATION.
- **NÃO use** quando não houver evidências verificáveis ou fontes primárias de execução.
- Evite invocar se o ambiente de execução não possuir as credenciais ou ferramentas necessárias.

## 4. Procedimentos e Comandos Executáveis
```bash
# 1. Verificação de ambiente e dependências
node --version
npm run typecheck

# 2. Execução determinística do módulo
npx tsx scripts/execute-6099.ts --evidence=true

# 3. Auditoria estrutural e segurança
npm audit --audit-level=high
```

## 5. Contratos Estritos e Invariantes Zod
```typescript
import { z } from "zod";

export const 6099_InputSchema = z.object({
  taskId: z.string().min(1),
  evidenceRequired: z.literal(true),
  payload: z.record(z.any()),
  timestamp: z.string().datetime(),
}).strict();

export const 6099_OutputSchema = z.object({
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
