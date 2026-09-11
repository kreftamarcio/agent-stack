---
name: azure-messaging
description: Habilidade técnica canônica e autenticada para Azure Messaging, cobrindo messaging_whatsapp_os com garantias de execução determinística, contratos estritos Zod e blindagem anti-alucinação.
domain: integration
category: MESSAGING_WHATSAPP_OS
---

# 🧠 Azure Messaging

## 1. Visão Geral e Propósito
Esta habilidade estabelece os procedimentos canônicos para **Azure Messaging** no ecossistema de engenharia avançada. Implementada com foco em invariantes determinísticos, idempotência e observabilidade ponta a ponta.

- **Domínio Canônico:** `integration`
- **Área Tecnológica:** `MESSAGING_WHATSAPP_OS`
- **Fonte Primária Indexada (Últimas 24h):** [https://raw.githubusercontent.com/microsoft/azure-skills/main/skills/azure-messaging/SKILL.md](https://raw.githubusercontent.com/microsoft/azure-skills/main/skills/azure-messaging/SKILL.md)
- **Resumo Técnico:** Habilidade técnica de classe mundial em MESSAGING_WHATSAPP_OS

## 2. Quando Usar (Triggers Positivos)
- Ative para arquitetar, implementar ou auditar soluções relativas a Azure Messaging.
- Aplique em fluxos que exigem conformidade estrita com contratos Zod e rastreabilidade total.
- Utilize em pipelines de integração contínua (CI/CD) e orquestração de agentes autônomos.

## 3. Quando NÃO Usar (Anti-Hallucination Boundaries)
- **NÃO use** para tarefas fora do escopo estrito de MESSAGING_WHATSAPP_OS.
- **NÃO use** quando não houver evidências verificáveis ou fontes primárias de execução.
- Evite invocar se o ambiente de execução não possuir as credenciais ou ferramentas necessárias.

## 4. Procedimentos e Comandos Executáveis
```bash
# 1. Verificação de ambiente e dependências
node --version
npm run typecheck

# 2. Execução determinística do módulo
npx tsx scripts/execute-azure-messaging.ts --evidence=true

# 3. Auditoria estrutural e segurança
npm audit --audit-level=high
```

## 5. Contratos Estritos e Invariantes Zod
```typescript
import { z } from "zod";

export const azure_messaging_InputSchema = z.object({
  taskId: z.string().min(1),
  evidenceRequired: z.literal(true),
  payload: z.record(z.any()),
  timestamp: z.string().datetime(),
}).strict();

export const azure_messaging_OutputSchema = z.object({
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
