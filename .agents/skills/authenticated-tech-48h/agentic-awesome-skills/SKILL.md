---
name: agentic-awesome-skills
description: Habilidade técnica canônica e autenticada para AAS Core, cobrindo ai_agents_orchestration com garantias de execução determinística, contratos estritos Zod e blindagem anti-alucinação.
domain: automation
category: AI_AGENTS_ORCHESTRATION
---

# 🧠 AAS Core

## 1. Visão Geral e Propósito
Esta habilidade estabelece os procedimentos canônicos para **AAS Core** no ecossistema de engenharia avançada. Implementada com foco em invariantes determinísticos, idempotência e observabilidade ponta a ponta.

- **Domínio Canônico:** `automation`
- **Área Tecnológica:** `AI_AGENTS_ORCHESTRATION`
- **Fonte Primária Indexada (Últimas 24h):** [https://github.com/sickn33/agentic-awesome-skills](https://github.com/sickn33/agentic-awesome-skills)
- **Resumo Técnico:** ... SKILL.md gh skill install sickn33/agentic-awesome-skills skills ... google-gemini/gemini-skills: Official Gemini skills - Gemini API, SDK and model interactions.

## 2. Quando Usar (Triggers Positivos)
- Ative para arquitetar, implementar ou auditar soluções relativas a AAS Core.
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
npx tsx scripts/execute-agentic-awesome-skills.ts --evidence=true

# 3. Auditoria estrutural e segurança
npm audit --audit-level=high
```

## 5. Contratos Estritos e Invariantes Zod
```typescript
import { z } from "zod";

export const agentic_awesome_skills_InputSchema = z.object({
  taskId: z.string().min(1),
  evidenceRequired: z.literal(true),
  payload: z.record(z.any()),
  timestamp: z.string().datetime(),
}).strict();

export const agentic_awesome_skills_OutputSchema = z.object({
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
