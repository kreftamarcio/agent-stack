---
name: startup-fullstack-delivery
description: Habilidade técnica canônica e autenticada para Startup Fullstack Delivery, cobrindo fullstack_frontend com garantias de execução determinística, contratos estritos Zod e blindagem anti-alucinação.
domain: design
category: FULLSTACK_FRONTEND
---

# 🧠 Startup Fullstack Delivery

## 1. Visão Geral e Propósito
Esta habilidade estabelece os procedimentos canônicos para **Startup Fullstack Delivery** no ecossistema de engenharia avançada. Implementada com foco em invariantes determinísticos, idempotência e observabilidade ponta a ponta.

- **Domínio Canônico:** `design`
- **Área Tecnológica:** `FULLSTACK_FRONTEND`
- **Fonte Primária Indexada (Últimas 24h):** [https://raw.githubusercontent.com/garrytan/gstack/main/skills/fullstack-delivery/SKILL.md](https://raw.githubusercontent.com/garrytan/gstack/main/skills/fullstack-delivery/SKILL.md)
- **Resumo Técnico:** Habilidade técnica de classe mundial em FULLSTACK_FRONTEND

## 2. Quando Usar (Triggers Positivos)
- Ative para arquitetar, implementar ou auditar soluções relativas a Startup Fullstack Delivery.
- Aplique em fluxos que exigem conformidade estrita com contratos Zod e rastreabilidade total.
- Utilize em pipelines de integração contínua (CI/CD) e orquestração de agentes autônomos.

## 3. Quando NÃO Usar (Anti-Hallucination Boundaries)
- **NÃO use** para tarefas fora do escopo estrito de FULLSTACK_FRONTEND.
- **NÃO use** quando não houver evidências verificáveis ou fontes primárias de execução.
- Evite invocar se o ambiente de execução não possuir as credenciais ou ferramentas necessárias.

## 4. Procedimentos e Comandos Executáveis
```bash
# 1. Verificação de ambiente e dependências
node --version
npm run typecheck

# 2. Execução determinística do módulo
npx tsx scripts/execute-startup-fullstack-delivery.ts --evidence=true

# 3. Auditoria estrutural e segurança
npm audit --audit-level=high
```

## 5. Contratos Estritos e Invariantes Zod
```typescript
import { z } from "zod";

export const startup_fullstack_delivery_InputSchema = z.object({
  taskId: z.string().min(1),
  evidenceRequired: z.literal(true),
  payload: z.record(z.any()),
  timestamp: z.string().datetime(),
}).strict();

export const startup_fullstack_delivery_OutputSchema = z.object({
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
