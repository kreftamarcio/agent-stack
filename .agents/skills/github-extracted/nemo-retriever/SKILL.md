---
name: nemo-retriever
description: Habilidade técnica canônica e auditada para Nemo Retriever, com suporte a contratos estritos Zod e blindagem anti-alucinação.
domain: automation
category: AI_AGENTS_ORCHESTRATION
---

# 🧠 Nemo Retriever

## 1. Visão Geral e Propósito
Esta habilidade estabelece os procedimentos operacionais para **Nemo Retriever** no ecossistema Q1 Agent Stack.
- **Domínio Canônico:** `automation`
- **Categoria Técnica:** `AI_AGENTS_ORCHESTRATION`
- **Repositório de Origem:** NVIDIA/skills
- **Fonte Primária Verificada:** [https://raw.githubusercontent.com/NVIDIA/skills/main/skills/nemo-retriever/SKILL.md](https://raw.githubusercontent.com/NVIDIA/skills/main/skills/nemo-retriever/SKILL.md)

## 2. Quando Usar (Positive Triggers)
- Ative para automação, arquitetura ou auditoria relacionada a Nemo Retriever.
- Utilize quando a operação exigir garantias determinísticas, idempotência e observabilidade ponta a ponta.
- Execute em pipelines de verificação contínua e orquestração de subagentes.

## 3. Quando NÃO Usar (Anti-Hallucination Boundaries)
- **NÃO use** para tarefas fora do escopo estrito de AI_AGENTS_ORCHESTRATION.
- **NÃO use** quando não houver evidências primárias rastreáveis.
- Proibida a execução sem validação de tipos em tempo de execução.

## 4. Procedimentos e Comandos Executáveis
```bash
# 1. Verificação do ambiente
node -v && npm run typecheck

# 2. Execução determinística com coleta de evidência
npx tsx scripts/execute-nemo-retriever.ts --evidence=true

# 3. Auditoria de segurança e gates
npm run gate:no-fake-auth
```

## 5. Contratos Estritos e Invariantes Zod
```typescript
import { z } from "zod";

export const nemo_retriever_InputSchema = z.object({
  id: z.string().min(1),
  evidenceRequired: z.literal(true),
  payload: z.record(z.any()),
  timestamp: z.string().datetime(),
}).strict();

export const nemo_retriever_OutputSchema = z.object({
  success: z.boolean(),
  hash: z.string().length(64),
  metrics: z.record(z.number()),
  logs: z.array(z.string()),
}).strict();
```

## 6. Circuit Breaker & Resiliência
- **Retentativas:** Máximo de 3 tentativas com backoff exponencial.
- **Timeout Máximo:** 120.000ms com cancelamento gracioso.
- **Fail-Closed:** Falhas de validação interrompem o fluxo sem efeitos colaterais.

## 7. Referências e Padrão
- **Standard:** Q1 Canonical Enterprise Standard
- **Repositório:** [NVIDIA/skills](https://raw.githubusercontent.com/NVIDIA/skills/main/skills/nemo-retriever/SKILL.md)
- **Licença:** MIT / Open Source
