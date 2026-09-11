---
name: "q1-context-integrations-mesh"
description: "Hub de ancoragem de memória de contexto, Knowledge Graphs, conectores de comunicação corporativa (Slack, ClickUp, GitLab)."
category: "Documents, Automation & Office"
score: 90.0
rank: 500
version: "1.0.0"
author: "Q1 Agent Stack & Ecosystem"
---

# q1-context-integrations-mesh

## Quando Usar / Triggers de Ativação
Esta habilidade é ativada em pipelines autônomos quando identificada a intenção funcional correspondente.

## Contratos Zod & Circuit Breakers
- maxAttempts: 3
- timeoutMs: 120000
- evidenceRequired: true

## Descrição e Fluxo Operacional
# 🌐 Q1 Context Window & Enterprise Integrations Mesh

## 1. Quando usar (Triggers de Ativação)
- Ative para gerenciamento de tokens de contexto, memória semântica e integração com ferramentas de comunicação.
- Total de habilidades especializadas indexadas neste Hub: **283 skills**.
- Execução orientada a contratos Zod, garantindo determinismo, idempotência e ausência de efeitos colaterais.

## 2. Visão Geral e Arquitetura
```mermaid
graph LR
    User([Chamada de Agente]) --> Hub[Q1-CONTEXT-INTEGRATIONS-MESH]
    Hub --> Router[Roteador Semântico / Intent Matcher]
    Router --> Catalog[Catálogo de 283 Habilidades]
    Catalog --> Executor[Execução Idempotente com Circuit Breaker <= 3]
```

## 3. Catálogo de Habilidades (283 Skills Auditadas e Validadas)

| ID da Skill | Nome Canônico | Domínio | Status |
| :--- | :--- | :---: | :---: |
| `recipe-batch-invite-to-event` | recipe-batch-invite-to-event | `context` | `validated` |
| `recipe-create-classroom-course` | recipe-create-classroom-course | `context` | `validated` |
| `recipe-create-doc-from-template` | recipe-create-doc-from-template | `context` | `validated` |
| `recipe-create-feedback-form` | recipe-create-feedback-form | `context` | `validated` |
| `recipe-create-meet-space` | recipe-create-meet-space | `context` | `validated` |
| `recipe-create-shared-drive` | recipe-create-shared-drive | `context` | `validated` |
| `recipe-draft-email-from-doc` | recipe-draft-email-from-doc | `context` | `validated` |
| `recipe-email-drive-link` | recipe-email-drive-link | `context` | `validated` |
| `recipe-forward-labeled-emails` | recipe-forward-labeled-emails | `context` | `validated` |
| `recipe-label-and-archive-emails` | recipe-label-and-archive-emails | `context` | `validated` |
| `recipe-save-email-attachments` | recipe-save-email-attachments | `context` | `validated` |
| `recipe-save-email-to-doc` | recipe-save-email-to-doc | `context` | `validated` |
| `recipe-schedule-recurring-event` | recipe-schedule-recurring-event | `context` | `validated` |
| `recipe-send-team-announcement` | recipe-send-team-announcement | `context` | `validated` |
| `recipe-share-doc-and-notify` | recipe-share-doc-and-notify | `context` | `validated` |
| `recipe-share-event-materials` | recipe-share-event-materials | `context` | `validated` |
| `recipe-share-folder-with-team` | recipe-share-folder-with-team | `context` | `validated` |
| `refactor` | refactor | `context` | `validated` |
| `referral-program` | referral-program | `context` | `validated` |
| `returns-reverse-logistics` | returns-reverse-logistics | `context` | `validated` |
| `roundup` | roundup | `context` | `validated` |
| `roundup-setup` | roundup-setup | `context` | `validated` |
| `saas-mvp-launcher` | saas-mvp-launcher | `context` | `validated` |
| `sales-automator` | sales-automator | `context` | `validated` |
| `sales-funnel-blueprint` | sales-funnel-blueprint | `context` | `validated` |
| `salesforce-automation` | salesforce-automation | `context` | `validated` |
| `salesforce-component-standards` | salesforce-component-standards | `context` | `validated` |
| `salesforce-development` | salesforce-development | `context` | `validated` |
| `salesforce-flow-design` | salesforce-flow-design | `context` | `validated` |
| `scaling-data-volume` | qdrant-scaling-data-volume | `context` | `validated` |
| `schema-markup` | schema-markup | `context` | `validated` |
| `segment-cdp` | segment-cdp | `context` | `validated` |
| `sendgrid-automation` | sendgrid-automation | `context` | `validated` |
| `seo` | seo | `context` | `validated` |
| `seo-aeo-blog-writer` | seo-aeo-blog-writer | `context` | `validated` |
| `seo-aeo-content-cluster` | seo-aeo-content-cluster | `context` | `validated` |
| `seo-aeo-content-quality-auditor` | seo-aeo-content-quality-auditor | `context` | `validated` |
| `seo-aeo-internal-linking` | seo-aeo-internal-linking | `context` | `validated` |
| `seo-aeo-keyword-research` | seo-aeo-keyword-research | `context` | `validated` |
| `seo-aeo-landing-page-writer` | seo-aeo-landing-page-writer | `context` | `validated` |
| `seo-aeo-meta-description-generator` | seo-aeo-meta-description-generator | `context` | `validated` |
| `seo-aeo-schema-generator` | seo-aeo-schema-generator | `context` | `validated` |
| `seo-cannibalization-detector` | seo-cannibalization-detector | `context` | `validated` |
| `seo-competitor-pages` | seo-competitor-pages | `context` | `validated` |
| `seo-content` | seo-content | `context` | `validated` |
| `seo-content-auditor` | seo-content-auditor | `context` | `validated` |
| `seo-content-planner` | seo-content-planner | `context` | `validated` |
| `seo-content-refresher` | seo-content-refresher | `context` | `validated` |
| `seo-content-writer` | seo-content-writer | `context` | `validated` |
| `seo-dataforseo` | seo-dataforseo | `context` | `validated` |
| `seo-drift` | seo-drift | `context` | `validated` |
| `seo-forensic-incident-response` | seo-forensic-incident-response | `context` | `validated` |
| `seo-fundamentals` | seo-fundamentals | `context` | `validated` |
| `seo-hreflang` | seo-hreflang | `context` | `validated` |
| `seo-keyword-strategist` | seo-keyword-strategist | `context` | `validated` |
| `seo-meta-optimizer` | seo-meta-optimizer | `context` | `validated` |
| `seo-plan` | seo-plan | `context` | `validated` |
| `seo-programmatic` | seo-programmatic | `context` | `validated` |
| `seo-snippet-hunter` | seo-snippet-hunter | `context` | `validated` |
| `seo-structure-architect` | seo-structure-architect | `context` | `validated` |
| `sequence-psychologist` | sequence-psychologist | `context` | `validated` |
| `sexual-health-analyzer` | sexual-health-analyzer | `context` | `validated` |
| `signup-flow-cro` | signup-flow-cro | `context` | `validated` |
| `skin-health-analyzer` | skin-health-analyzer | `context` | `validated` |
| `slack-automation` | slack-automation | `context` | `validated` |
| `slack-bot-builder` | slack-bot-builder | `context` | `validated` |
| `sliding-time-window` | qdrant-sliding-time-window | `context` | `validated` |
| `social-content` | social-content | `context` | `validated` |
| `social-post-writer-seo` | social-post-writer-seo | `context` | `validated` |
| `speed` | speed | `context` | `validated` |
| `sql-optimization` | sql-optimization | `context` | `validated` |
| `startup-business-analyst-business-case` | startup-business-analyst-business-case | `context` | `validated` |
| `startup-business-analyst-financial-projections` | startup-business-analyst-financial-projections | `context` | `validated` |
| `startup-business-analyst-market-opportunity` | startup-business-analyst-market-opportunity | `context` | `validated` |
| `startup-financial-modeling` | startup-financial-modeling | `context` | `validated` |
| `stripe-automation` | stripe-automation | `context` | `validated` |
| `stripe-integration` | stripe-integration | `context` | `validated` |
| `subject-line-psychologist` | subject-line-psychologist | `context` | `validated` |
| `team-collaboration-standup-notes` | team-collaboration-standup-notes | `context` | `validated` |
| `team-composition-analysis` | team-composition-analysis | `context` | `validated` |
| `technical-job-search` | technical-job-search | `context` | `validated` |
| `tools-page-seo-optimizer` | tools-page-seo-optimizer | `context` | `validated` |
| `travel-health-analyzer` | travel-health-analyzer | `context` | `validated` |
| `tugboat` | tugboat | `context` | `validated` |
| `wechat-official-account-strategist` | wechat-official-account-strategist | `context` | `validated` |
| `weixin-channel-setup` | weixin-channel-setup | `context` | `validated` |
| `wellally-tech` | wellally-tech | `context` | `validated` |
| `woo-guard` | woo-guard | `context` | `validated` |
| `wordpress-centric-high-seo-optimized-blogwriting-skill` | wordpress-centric-high-seo-optimized-blogwriting-skill | `context` | `validated` |
| `wp-site-health-auditor` | wp-site-health-auditor | `context` | `validated` |
| `wrike-automation` | wrike-automation | `context` | `validated` |
| `xiaohongshu-content-strategist` | xiaohongshu-content-strategist | `context` | `validated` |
| `xvary-stock-research` | xvary-stock-research | `context` | `validated` |
| `zapier-make-patterns` | zapier-make-patterns | `context` | `validated` |
| `agentmail` | agentmail | `integration` | `validated` |
| `asana` | asana | `integration` | `validated` |
| `bdi-mental-states` | bdi-mental-states | `integration` | `validated` |
| `better-icons` | better-icons | `integration` | `validated` |
| `connect-apps` | connect-apps | `integration` | `validated` |
| `consolidate` | consolidate | `integration` | `validated` |
| `convert-excel-to-md` | convert-excel-to-md | `integration` | `validated` |
| `convert-pdf-to-md` | convert-pdf-to-md | `integration` | `validated` |
| `convert-word-to-md` | convert-word-to-md | `integration` | `validated` |
| `create-issue` | create-issue | `integration` | `validated` |
| `cut-the-curve` | cut-the-curve | `integration` | `validated` |
| `datanalysis-credit-risk` | datanalysis-credit-risk | `integration` | `validated` |
| `developer-growth-analysis` | developer-growth-analysis | `integration` | `validated` |
| `docx` | docx | `integration` | `validated` |
| `email-best-practices` | email-best-practices | `integration` | `validated` |
| `example-command` | example-command | `integration` | `validated` |
| `fastapi` | fastapi | `integration` | `validated` |
| `geofeed-tuner` | geofeed-tuner | `integration` | `validated` |
| `github-q1-agent-stack-pat` | github-q1-agent-stack-pat | `integration` | `validated` |
| `gws-drive-upload` | gws-drive-upload | `integration` | `validated` |
| `gws-sheets` | gws-sheets | `integration` | `validated` |
| `gws-sheets-append` | gws-sheets-append | `integration` | `validated` |
| `gws-sheets-read` | gws-sheets-read | `integration` | `validated` |
| `lark-base` | lark-base | `integration` | `validated` |
| `lark-doc` | lark-doc | `integration` | `validated` |
| `lark-drive` | lark-drive | `integration` | `validated` |
| `lark-markdown` | lark-markdown | `integration` | `validated` |
| `lark-sheets` | lark-sheets | `integration` | `validated` |
| `lark-slides` | lark-slides | `integration` | `validated` |
| `meeting-prep` | meeting-prep | `integration` | `validated` |
| `mini-context-graph` | mini-context-graph | `integration` | `validated` |
| `n8n-mcp-agentic-bridge` | n8n-mcp-agentic-bridge | `integration` | `validated` |
| `obsidian-markdown` | obsidian-markdown | `integration` | `validated` |
| `ontoly-software-graph` | ontoly-software-graph | `integration` | `validated` |
| `openai-docs-skill` | openai-docs-skill | `integration` | `validated` |
| `openai-image-gen` | openai-image-gen | `integration` | `validated` |
| `openai-tts` | openai-tts | `integration` | `validated` |
| `openai-whisper` | openai-whisper | `integration` | `validated` |
| `pdf` | pdf | `integration` | `validated` |
| `pptx` | pptx | `integration` | `validated` |
| `relay-to-agent` | relay-to-agent | `integration` | `validated` |
| `research` | research | `integration` | `validated` |
| `skill-share` | skill-share | `integration` | `validated` |
| `slack-personal` | slack-personal | `integration` | `validated` |
| `slideshow` | slideshow | `integration` | `validated` |
| `writing-fragments` | writing-fragments | `integration` | `validated` |
| `xai-search` | xai-search | `integration` | `validated` |
| `xlsx` | xlsx | `integration` | `validated` |
| `zod` | zod | `integration` | `validated` |
| `2slides-ppt-generator` | 2slides-ppt-generator | `integration` | `validated` |
| `accint-solve` | accint-solve | `integration` | `validated` |
| `agent-harness-fault-injection` | agent-harness-fault-injection | `integration` | `validated` |
| `agent-memory` | agent-memory | `integration` | `validated` |
| `agent-memory-mcp` | agent-memory-mcp | `integration` | `validated` |
| `agent-memory-systems` | agent-memory-systems | `integration` | `validated` |
| `arm-cortex-expert` | arm-cortex-expert | `integration` | `validated` |
| `brendangregg-use-tsa` | brendangregg-use-tsa | `integration` | `validated` |
| `bug-reproduction-brief` | bug-reproduction-brief | `integration` | `validated` |
| `bulletmind` | bulletmind | `integration` | `validated` |
| `calc` | calc | `integration` | `validated` |
| `case-review` | case-review | `integration` | `validated` |
| `caveman-explore` | caveman-explore | `integration` | `validated` |
| `check-identity-pack` | check-identity-pack | `integration` | `validated` |
| `code-refactoring-context-restore` | code-refactoring-context-restore | `integration` | `validated` |
| `codebase-memory-mcp` | codebase-memory-mcp | `integration` | `validated` |
| `compile-knowledge` | compile-knowledge | `integration` | `validated` |
| `context-management-context-restore` | context-management-context-restore | `integration` | `validated` |
| `conversation-memory` | conversation-memory | `integration` | `validated` |
| `convert-plaintext-to-md` | convert-plaintext-to-md | `integration` | `validated` |
| `convex-docs` | convex-docs | `integration` | `validated` |
| `convex-launch-readiness` | convex-launch-readiness | `integration` | `validated` |
| `create-architectural-decision-record` | create-architectural-decision-record | `integration` | `validated` |
| `creating-oracle-to-postgres-migration-bug-report` | creating-oracle-to-postgres-migration-bug-report | `integration` | `validated` |
| `crossframe-review` | crossframe-review | `integration` | `validated` |
| `cv-generator` | cv-generator | `integration` | `validated` |
| `debugging` | qdrant-monitoring-debugging | `integration` | `validated` |
| `defuddle` | defuddle | `integration` | `validated` |
| `desk-journal` | desk-journal | `integration` | `validated` |
| `desk-open` | desk-open | `integration` | `validated` |
| `detect-ai-text` | detect-ai-text | `integration` | `validated` |
| `developer-onboarding` | developer-onboarding | `integration` | `validated` |
| `docs-generator` | docs-generator | `integration` | `validated` |
| `documentation-writer` | documentation-writer | `integration` | `validated` |
| `docx-official` | docx-official | `integration` | `validated` |
| `doublecheck` | doublecheck | `integration` | `validated` |
| `editorconfig` | editorconfig | `integration` | `validated` |
| `extract-document-data` | extract-document-data | `integration` | `validated` |
| `fact-check-x-complete` | fact-check-x-complete | `integration` | `validated` |
| `feature-tracking` | feature-tracking | `integration` | `validated` |
| `firebase-crashlytics` | firebase-crashlytics | `integration` | `validated` |
| `firecrawl` | firecrawl | `integration` | `validated` |
| `firecrawl-company-directories` | firecrawl-company-directories | `integration` | `validated` |
| `firecrawl-dashboard-reporting` | firecrawl-dashboard-reporting | `integration` | `validated` |
| `firecrawl-deep-research` | firecrawl-deep-research | `integration` | `validated` |
| `firecrawl-knowledge-ingest` | firecrawl-knowledge-ingest | `integration` | `validated` |
| `firecrawl-lead-gen` | firecrawl-lead-gen | `integration` | `validated` |
| `firecrawl-market-research` | firecrawl-market-research | `integration` | `validated` |
| `firecrawl-parse` | firecrawl-parse | `integration` | `validated` |
| `firecrawl-research-papers` | firecrawl-research-papers | `integration` | `validated` |
| `firecrawl-scrape` | firecrawl-scrape | `integration` | `validated` |
| `fitness-analyzer` | fitness-analyzer | `integration` | `validated` |
| `glmv-doc-based-writing` | glmv-doc-based-writing | `integration` | `validated` |
| `glmv-pdf-to-ppt` | glmv-pdf-to-ppt | `integration` | `validated` |
| `glmv-pdf-to-web` | glmv-pdf-to-web | `integration` | `validated` |
| `glmv-resume-screen` | glmv-resume-screen | `integration` | `validated` |
| `glmv-stock-analyst` | glmv-stock-analyst | `integration` | `validated` |
| `go-in-depth` | go-in-depth | `integration` | `validated` |
| `google-analytics-automation` | google-analytics-automation | `integration` | `validated` |
| `google-sheets-automation` | google-sheets-automation | `integration` | `validated` |
| `google-slides-automation` | google-slides-automation | `integration` | `validated` |
| `googlesheets-automation` | googlesheets-automation | `integration` | `validated` |
| `gws-admin-reports` | gws-admin-reports | `integration` | `validated` |
| `gws-slides` | gws-slides | `integration` | `validated` |
| `gws-workflow-standup-report` | gws-workflow-standup-report | `integration` | `validated` |
| `hig-components-dialogs` | hig-components-dialogs | `integration` | `validated` |
| `hugo-to-markdown` | hugo-to-markdown | `integration` | `validated` |
| `impress` | impress | `integration` | `validated` |
| `incident-postmortem` | incident-postmortem | `integration` | `validated` |
| `latchshot-page-capture` | latchshot-page-capture | `integration` | `validated` |
| `latex-paper-conversion` | latex-paper-conversion | `integration` | `validated` |
| `lemmaly` | lemmaly | `integration` | `validated` |
| `linkedin-content-generator` | linkedin-content-generator | `integration` | `validated` |
| `logic-diff` | logic-diff | `integration` | `validated` |
| `logic-explain` | logic-explain | `integration` | `validated` |
| `logistics-exception-management` | logistics-exception-management | `integration` | `validated` |
| `lore` | lore | `integration` | `validated` |
| `maintain-codex-wiki` | maintain-codex-wiki | `integration` | `validated` |
| `malware-analyst` | malware-analyst | `integration` | `validated` |
| `markdown-rendering` | markdown-rendering | `integration` | `validated` |
| `markdown-to-html` | markdown-to-html | `integration` | `validated` |
| `markstream-migration` | markstream-migration | `integration` | `validated` |
| `markstream-nuxt` | markstream-nuxt | `integration` | `validated` |
| `markstream-vue` | markstream-vue | `integration` | `validated` |
| `md-to-docx` | md-to-docx | `integration` | `validated` |
| `mdpr-skill` | mdpr-skill | `integration` | `validated` |
| `memory-forensics` | memory-forensics | `integration` | `validated` |
| `memory-merger` | memory-merger | `integration` | `validated` |
| `memory-safety-patterns` | memory-safety-patterns | `integration` | `validated` |
| `memory-usage-optimization` | qdrant-memory-usage-optimization | `integration` | `validated` |
| `migrating-oracle-to-postgres-data-access-code` | migrating-oracle-to-postgres-data-access-code | `integration` | `validated` |
| `mkdocs-translations` | mkdocs-translations | `integration` | `validated` |
| `odoo-qweb-templates` | odoo-qweb-templates | `integration` | `validated` |
| `office-productivity` | office-productivity | `integration` | `validated` |
| `oo-component-documentation` | oo-component-documentation | `integration` | `validated` |
| `pdf-conversion-router` | pdf-conversion-router | `integration` | `validated` |
| `pdf-official` | pdf-official | `integration` | `validated` |
| `pdftk-server` | pdftk-server | `integration` | `validated` |
| `performance-optimizer` | performance-optimizer | `integration` | `validated` |
| `performance-profiling` | performance-profiling | `integration` | `validated` |
| `postman-newman-automation` | postman-newman-automation | `integration` | `validated` |
| `power-bi-performance-troubleshooting` | power-bi-performance-troubleshooting | `integration` | `validated` |
| `pptx-deck-creation` | pptx-deck-creation | `integration` | `validated` |
| `pptx-official` | pptx-official | `integration` | `validated` |
| `price-psychology-strategist` | price-psychology-strategist | `integration` | `validated` |
| `professional-proofreader` | professional-proofreader | `integration` | `validated` |
| `publish-to-pages` | publish-to-pages | `integration` | `validated` |
| `python-pptx-generator` | python-pptx-generator | `integration` | `validated` |
| `qdrant-performance-optimization` | qdrant-performance-optimization | `integration` | `validated` |
| `qoder-delegate` | qoder-delegate | `integration` | `validated` |
| `radare2` | radare2 | `integration` | `validated` |
| `recipe-backup-sheet-as-csv` | recipe-backup-sheet-as-csv | `integration` | `validated` |
| `recipe-bulk-download-folder` | recipe-bulk-download-folder | `integration` | `validated` |
| `recipe-compare-sheet-tabs` | recipe-compare-sheet-tabs | `integration` | `validated` |
| `recipe-copy-sheet-for-new-month` | recipe-copy-sheet-for-new-month | `integration` | `validated` |
| `recipe-create-events-from-sheet` | recipe-create-events-from-sheet | `integration` | `validated` |
| `recipe-create-expense-tracker` | recipe-create-expense-tracker | `integration` | `validated` |
| `recipe-create-presentation` | recipe-create-presentation | `integration` | `validated` |
| `recipe-generate-report-from-sheet` | recipe-generate-report-from-sheet | `integration` | `validated` |
| `recipe-log-deal-update` | recipe-log-deal-update | `integration` | `validated` |
| `recipe-sync-contacts-to-sheet` | recipe-sync-contacts-to-sheet | `integration` | `validated` |
| `remember` | remember | `integration` | `validated` |
| `rex` | rex | `integration` | `validated` |
| `rich-elicitation` | rich-elicitation | `integration` | `validated` |
| `screen-adverse-media` | screen-adverse-media | `integration` | `validated` |
| `seo-sitemap` | seo-sitemap | `integration` | `validated` |
| `server-side-conversion-tracking` | server-side-conversion-tracking | `integration` | `validated` |
| `slides` | slides | `integration` | `validated` |
| `spark-optimization` | spark-optimization | `integration` | `validated` |
| `travel-planner` | travel-planner | `integration` | `validated` |
| `trigger-dev` | trigger-dev | `integration` | `validated` |
| `update-markdown-file-index` | update-markdown-file-index | `integration` | `validated` |
| `using-lwc` | using-lwc | `integration` | `validated` |
| `verify-citations` | verify-citations | `integration` | `validated` |
| `verify-document` | verify-document | `integration` | `validated` |
| `vscode-ext-localization` | vscode-ext-localization | `integration` | `validated` |
| `weightloss-analyzer` | weightloss-analyzer | `integration` | `validated` |
| `what-context-needed` | what-context-needed | `integration` | `validated` |
| `writer` | writer | `integration` | `validated` |
| `xlsx-official` | xlsx-official | `integration` | `validated` |

## 4. Invariantes de Execução
1. **Contratos Zod Estritos:** Validação de entradas e saídas antes e após a execução.
2. **Isolamento de Efeitos:** Execução idempotente sem poluição do estado global.
3. **Resiliência e Fallback:** Circuit breaker configurado com teto de 3 retentativas.
