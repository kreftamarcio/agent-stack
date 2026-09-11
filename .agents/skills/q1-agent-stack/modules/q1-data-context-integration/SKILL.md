---
name: "q1-data-context-integration"
description: "Hub de engenharia de dados, pipelines analíticos, RAG, gerenciamento de contexto de tokens, bancos vetoriais e integrações com serviços externos."
category: "Documents, Automation & Office"
score: 90.0
rank: 500
version: "1.0.0"
author: "Q1 Agent Stack & Ecosystem"
---

# q1-data-context-integration

## Quando Usar / Triggers de Ativação
Esta habilidade é ativada em pipelines autônomos quando identificada a intenção funcional correspondente.

## Contratos Zod & Circuit Breakers
- maxAttempts: 3
- timeoutMs: 120000
- evidenceRequired: true

## Descrição e Fluxo Operacional
# 📊 Q1 Data Engineering, Context & Integrations Hub

## 1. Quando usar (Triggers de Ativação)
- Ative para pipelines de dados, modelagem de banco de dados, RAG, compressão de contexto e conectores de serviços de terceiros.
- Total de habilidades especializadas indexadas neste Hub: **99 skills**.
- Execução orientada a contratos Zod, garantindo determinismo, idempotência e ausência de efeitos colaterais.

## 2. Visão Geral e Arquitetura
```mermaid
graph LR
    User([Chamada de Agente]) --> Hub[Q1-DATA-CONTEXT-INTEGRATION]
    Hub --> Router[Roteador Semântico / Intent Matcher]
    Router --> Catalog[Catálogo de 99 Habilidades]
    Catalog --> Executor[Execução Idempotente com Circuit Breaker <= 3]
```

## 3. Catálogo de Habilidades (99 Skills Auditadas e Validadas)

| ID da Skill | Nome Canônico | Domínio | Status |
| :--- | :--- | :---: | :---: |
| `agentmail` | agentmail | `integration` | `validated` |
| `analytics` | analytics | `context` | `validated` |
| `asana` | asana | `integration` | `validated` |
| `bdi-mental-states` | bdi-mental-states | `integration` | `validated` |
| `better-icons` | better-icons | `integration` | `validated` |
| `churn-prevention` | churn-prevention | `context` | `validated` |
| `cloudflare-email-service` | cloudflare-email-service | `context` | `validated` |
| `co-marketing` | co-marketing | `context` | `validated` |
| `cold-email` | cold-email | `context` | `validated` |
| `community-marketing` | community-marketing | `context` | `validated` |
| `competitor-profiling` | competitor-profiling | `context` | `validated` |
| `competitors` | competitors | `context` | `validated` |
| `connect-apps` | connect-apps | `integration` | `validated` |
| `consolidate` | consolidate | `integration` | `validated` |
| `content-strategy` | content-strategy | `context` | `validated` |
| `context-degradation` | context-degradation | `context` | `validated` |
| `context-window-engineering` | context-window-engineering | `context` | `validated` |
| `convert-excel-to-md` | convert-excel-to-md | `integration` | `validated` |
| `convert-pdf-to-md` | convert-pdf-to-md | `integration` | `validated` |
| `convert-word-to-md` | convert-word-to-md | `integration` | `validated` |
| `copy-editing` | copy-editing | `context` | `validated` |
| `copywriting` | copywriting | `context` | `validated` |
| `create-issue` | create-issue | `integration` | `validated` |
| `cro` | cro | `context` | `validated` |
| `customer-research` | customer-research | `context` | `validated` |
| `cut-the-curve` | cut-the-curve | `integration` | `validated` |
| `datanalysis-credit-risk` | datanalysis-credit-risk | `integration` | `validated` |
| `developer-growth-analysis` | developer-growth-analysis | `integration` | `validated` |
| `directory-submissions` | directory-submissions | `context` | `validated` |
| `docx` | docx | `integration` | `validated` |
| `dynamic-context-pruner-v2` | dynamic-context-pruner-v2 | `context` | `validated` |
| `email-best-practices` | email-best-practices | `integration` | `validated` |
| `emails` | emails | `context` | `validated` |
| `example-command` | example-command | `integration` | `validated` |
| `fastapi` | fastapi | `integration` | `validated` |
| `file-organizer` | file-organizer | `context` | `validated` |
| `filesystem-context` | filesystem-context | `context` | `validated` |
| `free-tools` | free-tools | `context` | `validated` |
| `geofeed-tuner` | geofeed-tuner | `integration` | `validated` |
| `github-q1-agent-stack-pat` | github-q1-agent-stack-pat | `integration` | `validated` |
| `gws-drive-upload` | gws-drive-upload | `integration` | `validated` |
| `gws-gmail-send` | gws-gmail-send | `context` | `validated` |
| `gws-sheets` | gws-sheets | `integration` | `validated` |
| `gws-sheets-append` | gws-sheets-append | `integration` | `validated` |
| `gws-sheets-read` | gws-sheets-read | `integration` | `validated` |
| `harness-engineering` | harness-engineering | `context` | `validated` |
| `k12-check-for-understanding` | k12-check-for-understanding | `context` | `validated` |
| `k12-lesson-differentiation` | k12-lesson-differentiation | `context` | `validated` |
| `k12-lesson-plan-creation` | k12-lesson-plan-creation | `context` | `validated` |
| `lark-base` | lark-base | `integration` | `validated` |
| `lark-doc` | lark-doc | `integration` | `validated` |
| `lark-drive` | lark-drive | `integration` | `validated` |
| `lark-markdown` | lark-markdown | `integration` | `validated` |
| `lark-sheets` | lark-sheets | `integration` | `validated` |
| `lark-slides` | lark-slides | `integration` | `validated` |
| `launch` | launch | `context` | `validated` |
| `lead-magnets` | lead-magnets | `context` | `validated` |
| `llm-cost-engineering` | llm-cost-engineering | `context` | `validated` |
| `marketing-ideas` | marketing-ideas | `context` | `validated` |
| `marketing-plan` | marketing-plan | `context` | `validated` |
| `marketing-psychology` | marketing-psychology | `context` | `validated` |
| `meeting-prep` | meeting-prep | `integration` | `validated` |
| `mini-context-graph` | mini-context-graph | `integration` | `validated` |
| `n8n-mcp-agentic-bridge` | n8n-mcp-agentic-bridge | `integration` | `validated` |
| `obsidian-markdown` | obsidian-markdown | `integration` | `validated` |
| `onboarding` | onboarding | `context` | `validated` |
| `ontoly-software-graph` | ontoly-software-graph | `integration` | `validated` |
| `openai-docs-skill` | openai-docs-skill | `integration` | `validated` |
| `openai-image-gen` | openai-image-gen | `integration` | `validated` |
| `openai-tts` | openai-tts | `integration` | `validated` |
| `openai-whisper` | openai-whisper | `integration` | `validated` |
| `pdf` | pdf | `integration` | `validated` |
| `planning-with-files` | planning-with-files | `context` | `validated` |
| `popups` | popups | `context` | `validated` |
| `pptx` | pptx | `integration` | `validated` |
| `pricing` | pricing | `context` | `validated` |
| `product-marketing` | product-marketing | `context` | `validated` |
| `programmatic-seo` | programmatic-seo | `context` | `validated` |
| `project-management-guru-adhd` | project-management-guru-adhd | `context` | `validated` |
| `prospecting` | prospecting | `context` | `validated` |
| `referrals` | referrals | `context` | `validated` |
| `relay-to-agent` | relay-to-agent | `integration` | `validated` |
| `research` | research | `integration` | `validated` |
| `revops` | revops | `context` | `validated` |
| `sales-enablement` | sales-enablement | `context` | `validated` |
| `schema` | schema | `context` | `validated` |
| `semantic-memory-router` | semantic-memory-router | `context` | `validated` |
| `signup` | signup | `context` | `validated` |
| `site-architecture` | site-architecture | `context` | `validated` |
| `skill-share` | skill-share | `integration` | `validated` |
| `slack-personal` | slack-personal | `integration` | `validated` |
| `slideshow` | slideshow | `integration` | `validated` |
| `sms` | sms | `context` | `validated` |
| `teach` | teach | `context` | `validated` |
| `turborepo` | turborepo | `context` | `validated` |
| `writing-fragments` | writing-fragments | `integration` | `validated` |
| `xai-search` | xai-search | `integration` | `validated` |
| `xlsx` | xlsx | `integration` | `validated` |
| `zod` | zod | `integration` | `validated` |

## 4. Invariantes de Execução
1. **Contratos Zod Estritos:** Validação de entradas e saídas antes e após a execução.
2. **Isolamento de Efeitos:** Execução idempotente sem poluição do estado global.
3. **Resiliência e Fallback:** Circuit breaker configurado com teto de 3 retentativas.
