---
name: "q1-data-mlops-engineering"
description: "Hub de engenharia de dados, otimização de consultas SQL, modelagem de banco de dados, Delta Lake e pipelines MLOps."
category: "Documents, Automation & Office"
score: 90.0
rank: 500
version: "1.0.0"
author: "Q1 Agent Stack & Ecosystem"
---

# q1-data-mlops-engineering

## Quando Usar / Triggers de Ativação
Esta habilidade é ativada em pipelines autônomos quando identificada a intenção funcional correspondente.

## Contratos Zod & Circuit Breakers
- maxAttempts: 3
- timeoutMs: 120000
- evidenceRequired: true

## Descrição e Fluxo Operacional
# 📊 Q1 Data Engineering, SQL & MLOps Pipelines

## 1. Quando usar (Triggers de Ativação)
- Ative para modelagem de banco de dados, tuning de SQL, pipelines de ML e arquitetura de dados analíticos.
- Total de habilidades especializadas indexadas neste Hub: **248 skills**.
- Execução orientada a contratos Zod, garantindo determinismo, idempotência e ausência de efeitos colaterais.

## 2. Visão Geral e Arquitetura
```mermaid
graph LR
    User([Chamada de Agente]) --> Hub[Q1-DATA-MLOPS-ENGINEERING]
    Hub --> Router[Roteador Semântico / Intent Matcher]
    Router --> Catalog[Catálogo de 248 Habilidades]
    Catalog --> Executor[Execução Idempotente com Circuit Breaker <= 3]
```

## 3. Catálogo de Habilidades (248 Skills Auditadas e Validadas)

| ID da Skill | Nome Canônico | Domínio | Status |
| :--- | :--- | :---: | :---: |
| `conductor-status` | conductor-status | `mlops` | `validated` |
| `crossframe-notebook` | crossframe-notebook | `mlops` | `validated` |
| `csharp` | csharp | `mlops` | `validated` |
| `data-scientist` | data-scientist | `mlops` | `validated` |
| `database-migrations-sql-migrations` | database-migrations-sql-migrations | `mlops` | `validated` |
| `database-optimizer` | database-optimizer | `mlops` | `validated` |
| `fabric-lakehouse` | fabric-lakehouse | `mlops` | `validated` |
| `frontend-observability` | frontend-observability | `mlops` | `validated` |
| `geoffrey-hinton` | geoffrey-hinton | `mlops` | `validated` |
| `golang-database` | golang-database | `mlops` | `validated` |
| `helm-chart-scaffolding` | helm-chart-scaffolding | `mlops` | `validated` |
| `hugging-face-dataset-viewer` | hugging-face-dataset-viewer | `mlops` | `validated` |
| `hugging-face-datasets` | hugging-face-datasets | `mlops` | `validated` |
| `hugging-face-model-trainer` | hugging-face-model-trainer | `mlops` | `validated` |
| `hugging-face-paper-publisher` | hugging-face-paper-publisher | `mlops` | `validated` |
| `hugging-face-papers` | hugging-face-papers | `mlops` | `validated` |
| `hugging-face-vision-trainer` | hugging-face-vision-trainer | `mlops` | `validated` |
| `huggingface-datasets` | huggingface-datasets | `mlops` | `validated` |
| `huggingface-llm-trainer` | huggingface-llm-trainer | `mlops` | `validated` |
| `huggingface-papers` | huggingface-papers | `mlops` | `validated` |
| `huggingface-vision-trainer` | huggingface-vision-trainer | `mlops` | `validated` |
| `ml-engineer` | ml-engineer | `mlops` | `validated` |
| `monte-carlo-monitor-creation` | monte-carlo-monitor-creation | `mlops` | `validated` |
| `monte-carlo-prevent` | monte-carlo-prevent | `mlops` | `validated` |
| `monte-carlo-validation-notebook` | monte-carlo-validation-notebook | `mlops` | `validated` |
| `neon-postgres-egress-optimizer` | neon-postgres-egress-optimizer | `mlops` | `validated` |
| `paper-context-resolver` | paper-context-resolver | `mlops` | `validated` |
| `persona-researcher` | persona-researcher | `mlops` | `validated` |
| `plotly` | plotly | `mlops` | `validated` |
| `postgresql-code-review` | postgresql-code-review | `mlops` | `validated` |
| `postgresql-optimization` | postgresql-optimization | `mlops` | `validated` |
| `prisma-database-setup` | prisma-database-setup | `mlops` | `validated` |
| `prisma-driver-adapter-implementation` | prisma-driver-adapter-implementation | `mlops` | `validated` |
| `prisma-upgrade-v7` | prisma-upgrade-v7 | `mlops` | `validated` |
| `qdrant-scaling` | qdrant-scaling | `mlops` | `validated` |
| `quant-analyst` | quant-analyst | `mlops` | `validated` |
| `recipe-create-task-list` | recipe-create-task-list | `mlops` | `validated` |
| `scala` | scala | `mlops` | `validated` |
| `scientific-writing` | scientific-writing | `mlops` | `validated` |
| `seaborn` | seaborn | `mlops` | `validated` |
| `snowflake-development` | snowflake-development | `mlops` | `validated` |
| `sql-code-review` | sql-code-review | `mlops` | `validated` |
| `sql-optimization-patterns` | sql-optimization-patterns | `mlops` | `validated` |
| `sql-pro` | sql-pro | `mlops` | `validated` |
| `sql-sentinel` | sql-sentinel | `mlops` | `validated` |
| `sql-server-table-reconciliation` | sql-server-table-reconciliation | `mlops` | `validated` |
| `sqlmap-database-pentesting` | sqlmap-database-pentesting | `mlops` | `validated` |
| `ssma-console` | ssma-console | `mlops` | `validated` |
| `analytics` | analytics | `context` | `validated` |
| `churn-prevention` | churn-prevention | `context` | `validated` |
| `cloudflare-email-service` | cloudflare-email-service | `context` | `validated` |
| `co-marketing` | co-marketing | `context` | `validated` |
| `cold-email` | cold-email | `context` | `validated` |
| `community-marketing` | community-marketing | `context` | `validated` |
| `competitor-profiling` | competitor-profiling | `context` | `validated` |
| `competitors` | competitors | `context` | `validated` |
| `content-strategy` | content-strategy | `context` | `validated` |
| `context-degradation` | context-degradation | `context` | `validated` |
| `context-window-engineering` | context-window-engineering | `context` | `validated` |
| `copy-editing` | copy-editing | `context` | `validated` |
| `copywriting` | copywriting | `context` | `validated` |
| `cro` | cro | `context` | `validated` |
| `customer-research` | customer-research | `context` | `validated` |
| `directory-submissions` | directory-submissions | `context` | `validated` |
| `dynamic-context-pruner-v2` | dynamic-context-pruner-v2 | `context` | `validated` |
| `emails` | emails | `context` | `validated` |
| `file-organizer` | file-organizer | `context` | `validated` |
| `filesystem-context` | filesystem-context | `context` | `validated` |
| `free-tools` | free-tools | `context` | `validated` |
| `gws-gmail-send` | gws-gmail-send | `context` | `validated` |
| `harness-engineering` | harness-engineering | `context` | `validated` |
| `k12-check-for-understanding` | k12-check-for-understanding | `context` | `validated` |
| `k12-lesson-differentiation` | k12-lesson-differentiation | `context` | `validated` |
| `k12-lesson-plan-creation` | k12-lesson-plan-creation | `context` | `validated` |
| `launch` | launch | `context` | `validated` |
| `lead-magnets` | lead-magnets | `context` | `validated` |
| `llm-cost-engineering` | llm-cost-engineering | `context` | `validated` |
| `marketing-ideas` | marketing-ideas | `context` | `validated` |
| `marketing-plan` | marketing-plan | `context` | `validated` |
| `marketing-psychology` | marketing-psychology | `context` | `validated` |
| `onboarding` | onboarding | `context` | `validated` |
| `planning-with-files` | planning-with-files | `context` | `validated` |
| `popups` | popups | `context` | `validated` |
| `pricing` | pricing | `context` | `validated` |
| `product-marketing` | product-marketing | `context` | `validated` |
| `programmatic-seo` | programmatic-seo | `context` | `validated` |
| `project-management-guru-adhd` | project-management-guru-adhd | `context` | `validated` |
| `prospecting` | prospecting | `context` | `validated` |
| `referrals` | referrals | `context` | `validated` |
| `revops` | revops | `context` | `validated` |
| `sales-enablement` | sales-enablement | `context` | `validated` |
| `schema` | schema | `context` | `validated` |
| `semantic-memory-router` | semantic-memory-router | `context` | `validated` |
| `signup` | signup | `context` | `validated` |
| `site-architecture` | site-architecture | `context` | `validated` |
| `sms` | sms | `context` | `validated` |
| `teach` | teach | `context` | `validated` |
| `turborepo` | turborepo | `context` | `validated` |
| `00-andruia-consultant` | 00-andruia-consultant | `context` | `validated` |
| `activecampaign-automation` | activecampaign-automation | `context` | `validated` |
| `ai-analyzer` | ai-analyzer | `context` | `validated` |
| `alternatives-pages` | alternatives-pages | `context` | `validated` |
| `architecture-blueprint-generator` | architecture-blueprint-generator | `context` | `validated` |
| `attribution` | attribution | `context` | `validated` |
| `azure-communication-common-java` | azure-communication-common-java | `context` | `validated` |
| `billing-automation` | billing-automation | `context` | `validated` |
| `blog-writing-guide` | blog-writing-guide | `context` | `validated` |
| `brevo-automation` | brevo-automation | `context` | `validated` |
| `bullmq-specialist` | bullmq-specialist | `context` | `validated` |
| `cc-skill-continuous-learning` | cc-skill-continuous-learning | `context` | `validated` |
| `chrome-extension-developer` | chrome-extension-developer | `context` | `validated` |
| `claude-ally-health` | claude-ally-health | `context` | `validated` |
| `competitor-tracking` | competitor-tracking | `context` | `validated` |
| `content-marketer` | content-marketer | `context` | `validated` |
| `convertkit-automation` | convertkit-automation | `context` | `validated` |
| `convex-billing` | convex-billing | `context` | `validated` |
| `copywriting-psychologist` | copywriting-psychologist | `context` | `validated` |
| `crossframe-casebook` | crossframe-casebook | `context` | `validated` |
| `crossframe-dialogue` | crossframe-dialogue | `context` | `validated` |
| `crossframe-essay` | crossframe-essay | `context` | `validated` |
| `crossframe-org` | crossframe-org | `context` | `validated` |
| `crossframe-suite` | crossframe-suite | `context` | `validated` |
| `customer-psychographic-profiler` | customer-psychographic-profiler | `context` | `validated` |
| `customer-support` | customer-support | `context` | `validated` |
| `d365-solution-blueprint` | d365-solution-blueprint | `context` | `validated` |
| `daily-prep` | daily-prep | `context` | `validated` |
| `data-storytelling` | data-storytelling | `context` | `validated` |
| `deepapi` | deepapi | `context` | `validated` |
| `dev-to-hashnode` | dev-to-hashnode | `context` | `validated` |
| `developer-newsletter` | developer-newsletter | `context` | `validated` |
| `developer-seo` | developer-seo | `context` | `validated` |
| `docusign-automation` | docusign-automation | `context` | `validated` |
| `email-drafter` | email-drafter | `context` | `validated` |
| `email-issue-fixer` | email-issue-fixer | `context` | `validated` |
| `email-sequence` | email-sequence | `context` | `validated` |
| `email-systems` | email-systems | `context` | `validated` |
| `emotional-arc-designer` | emotional-arc-designer | `context` | `validated` |
| `employment-contract-templates` | employment-contract-templates | `context` | `validated` |
| `energy-procurement` | energy-procurement | `context` | `validated` |
| `events` | events | `context` | `validated` |
| `exam-ready` | exam-ready | `context` | `validated` |
| `examprep-ai` | examprep-ai | `context` | `validated` |
| `family-health-analyzer` | family-health-analyzer | `context` | `validated` |
| `firebase-auth-basics` | firebase-auth-basics | `context` | `validated` |
| `firecrawl-lead-research` | firecrawl-lead-research | `context` | `validated` |
| `firecrawl-monitor` | firecrawl-monitor | `context` | `validated` |
| `firecrawl-seo-audit` | firecrawl-seo-audit | `context` | `validated` |
| `flowhunt-skill` | flowhunt-skill | `context` | `validated` |
| `form-cro` | form-cro | `context` | `validated` |
| `formik-patterns` | formik-patterns | `context` | `validated` |
| `fp-data-transforms` | fp-data-transforms | `context` | `validated` |
| `freshdesk-automation` | freshdesk-automation | `context` | `validated` |
| `freshservice-automation` | freshservice-automation | `context` | `validated` |
| `funnel-platform-picker` | funnel-platform-picker | `context` | `validated` |
| `gdpr-compliant` | gdpr-compliant | `context` | `validated` |
| `godot-4-migration` | godot-4-migration | `context` | `validated` |
| `growth-engine` | growth-engine | `context` | `validated` |
| `gtm-0-to-1-launch` | gtm-0-to-1-launch | `context` | `validated` |
| `gtm-board-and-investor-communication` | gtm-board-and-investor-communication | `context` | `validated` |
| `gtm-enterprise-account-planning` | gtm-enterprise-account-planning | `context` | `validated` |
| `gtm-enterprise-onboarding` | gtm-enterprise-onboarding | `context` | `validated` |
| `gtm-operating-cadence` | gtm-operating-cadence | `context` | `validated` |
| `gtm-partnership-architecture` | gtm-partnership-architecture | `context` | `validated` |
| `gtm-positioning-strategy` | gtm-positioning-strategy | `context` | `validated` |
| `gtm-product-led-growth` | gtm-product-led-growth | `context` | `validated` |
| `gtm-technical-product-pricing` | gtm-technical-product-pricing | `context` | `validated` |
| `gws-classroom` | gws-classroom | `context` | `validated` |
| `gws-gmail-forward` | gws-gmail-forward | `context` | `validated` |
| `gws-gmail-reply` | gws-gmail-reply | `context` | `validated` |
| `gws-gmail-reply-all` | gws-gmail-reply-all | `context` | `validated` |
| `gws-gmail-watch` | gws-gmail-watch | `context` | `validated` |
| `gws-workflow-email-to-task` | gws-workflow-email-to-task | `context` | `validated` |
| `gws-workflow-weekly-digest` | gws-workflow-weekly-digest | `context` | `validated` |
| `health-trend-analyzer` | health-trend-analyzer | `context` | `validated` |
| `hig-technologies` | hig-technologies | `context` | `validated` |
| `hr-pro` | hr-pro | `context` | `validated` |
| `incident-responder` | incident-responder | `context` | `validated` |
| `influencer-marketing` | influencer-marketing | `context` | `validated` |
| `inngest` | inngest | `context` | `validated` |
| `internal-comms-anthropic` | internal-comms-anthropic | `context` | `validated` |
| `internal-comms-community` | internal-comms-community | `context` | `validated` |
| `inventory-demand-planning` | inventory-demand-planning | `context` | `validated` |
| `it-manager-hospital` | it-manager-hospital | `context` | `validated` |
| `it-manager-pro` | it-manager-pro | `context` | `validated` |
| `jobs-to-be-done-analyst` | jobs-to-be-done-analyst | `context` | `validated` |
| `k12-lesson-prep` | k12-lesson-prep | `context` | `validated` |
| `keyword-extractor` | keyword-extractor | `context` | `validated` |
| `klaviyo-automation` | klaviyo-automation | `context` | `validated` |
| `kpi-dashboard-design` | kpi-dashboard-design | `context` | `validated` |
| `launch-strategy` | launch-strategy | `context` | `validated` |
| `learn` | learn | `context` | `validated` |
| `legal-advisor` | legal-advisor | `context` | `validated` |
| `leiloeiro-ia` | leiloeiro-ia | `context` | `validated` |
| `lesson-generator` | lesson-generator | `context` | `validated` |
| `lex` | lex | `context` | `validated` |
| `linkedin-post-formatter` | linkedin-post-formatter | `context` | `validated` |
| `local-legal-seo-audit` | local-legal-seo-audit | `context` | `validated` |
| `logic-fix-all` | logic-fix-all | `context` | `validated` |
| `longbridge-fundamentals` | longbridge-fundamentals | `context` | `validated` |
| `mailchimp-automation` | mailchimp-automation | `context` | `validated` |
| `mailtrap-managing-contacts` | mailtrap-managing-contacts | `context` | `validated` |
| `market-sizing-analysis` | market-sizing-analysis | `context` | `validated` |
| `marketing-council` | marketing-council | `context` | `validated` |
| `marketing-loops` | marketing-loops | `context` | `validated` |
| `micro-saas-launcher` | micro-saas-launcher | `context` | `validated` |
| `microservices-patterns` | microservices-patterns | `context` | `validated` |
| `monetization` | monetization | `context` | `validated` |
| `monte-carlo-asset-health` | monte-carlo-asset-health | `context` | `validated` |
| `n8n-binary-and-data` | n8n-binary-and-data | `context` | `validated` |
| `n8n-expression-syntax` | n8n-expression-syntax | `context` | `validated` |
| `occupational-health-analyzer` | occupational-health-analyzer | `context` | `validated` |
| `odoo-accounting-setup` | odoo-accounting-setup | `context` | `validated` |
| `odoo-ecommerce-configurator` | odoo-ecommerce-configurator | `context` | `validated` |
| `odoo-hr-payroll-setup` | odoo-hr-payroll-setup | `context` | `validated` |
| `odoo-inventory-optimizer` | odoo-inventory-optimizer | `context` | `validated` |
| `odoo-l10n-compliance` | odoo-l10n-compliance | `context` | `validated` |
| `odoo-manufacturing-advisor` | odoo-manufacturing-advisor | `context` | `validated` |
| `odoo-project-timesheet` | odoo-project-timesheet | `context` | `validated` |
| `odoo-purchase-workflow` | odoo-purchase-workflow | `context` | `validated` |
| `odoo-sales-crm-expert` | odoo-sales-crm-expert | `context` | `validated` |
| `odoo-shopify-integration` | odoo-shopify-integration | `context` | `validated` |
| `offers` | offers | `context` | `validated` |
| `onboarding-cro` | onboarding-cro | `context` | `validated` |
| `open-source-marketing` | open-source-marketing | `context` | `validated` |
| `oral-health-analyzer` | oral-health-analyzer | `context` | `validated` |
| `outlook-automation` | outlook-automation | `context` | `validated` |
| `paid-ads` | paid-ads | `context` | `validated` |
| `people-data` | people-data | `context` | `validated` |
| `performance-review-writer` | performance-review-writer | `context` | `validated` |
| `persona-customer-support` | persona-customer-support | `context` | `validated` |
| `persona-event-coordinator` | persona-event-coordinator | `context` | `validated` |
| `persona-exec-assistant` | persona-exec-assistant | `context` | `validated` |
| `persona-hr-coordinator` | persona-hr-coordinator | `context` | `validated` |
| `persona-project-manager` | persona-project-manager | `context` | `validated` |
| `persona-sales-ops` | persona-sales-ops | `context` | `validated` |
| `persona-team-lead` | persona-team-lead | `context` | `validated` |
| `pitch-psychologist` | pitch-psychologist | `context` | `validated` |
| `post-purchase-upsell-flow` | post-purchase-upsell-flow | `context` | `validated` |
| `postmark-automation` | postmark-automation | `context` | `validated` |
| `power-bi-dax-optimization` | power-bi-dax-optimization | `context` | `validated` |
| `powerbi-modeling` | powerbi-modeling | `context` | `validated` |
| `pricing-strategy` | pricing-strategy | `context` | `validated` |
| `product-decision-agent` | product-decision-agent | `context` | `validated` |
| `product-manager` | product-manager | `context` | `validated` |
| `product-marketing-context` | product-marketing-context | `context` | `validated` |
| `production-scheduling` | production-scheduling | `context` | `validated` |
| `public-relations` | public-relations | `context` | `validated` |
| `quality-nonconformance` | quality-nonconformance | `context` | `validated` |

## 4. Invariantes de Execução
1. **Contratos Zod Estritos:** Validação de entradas e saídas antes e após a execução.
2. **Isolamento de Efeitos:** Execução idempotente sem poluição do estado global.
3. **Resiliência e Fallback:** Circuit breaker configurado com teto de 3 retentativas.
