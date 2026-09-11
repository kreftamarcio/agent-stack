---
name: "q1-automation-workflows"
description: "Hub de habilidades para automação de tarefas, web scraping, workflows determinísticos n8n, processamento de arquivos e integração de APIs."
category: "Documents, Automation & Office"
score: 90.0
rank: 500
version: "1.0.0"
author: "Q1 Agent Stack & Ecosystem"
---

# q1-automation-workflows

## Quando Usar / Triggers de Ativação
Esta habilidade é ativada em pipelines autônomos quando identificada a intenção funcional correspondente.

## Contratos Zod & Circuit Breakers
- maxAttempts: 3
- timeoutMs: 120000
- evidenceRequired: true

## Descrição e Fluxo Operacional
# ⚡ Q1 Workflows, Scraping & Automation Hub

## 1. Quando usar (Triggers de Ativação)
- Ative para tarefas de extração de dados, automação de processos, web scraping, robôs de integração e fluxos n8n.
- Total de habilidades especializadas indexadas neste Hub: **193 skills**.
- Execução orientada a contratos Zod, garantindo determinismo, idempotência e ausência de efeitos colaterais.

## 2. Visão Geral e Arquitetura
```mermaid
graph LR
    User([Chamada de Agente]) --> Hub[Q1-AUTOMATION-WORKFLOWS]
    Hub --> Router[Roteador Semântico / Intent Matcher]
    Router --> Catalog[Catálogo de 193 Habilidades]
    Catalog --> Executor[Execução Idempotente com Circuit Breaker <= 3]
```

## 3. Catálogo de Habilidades (193 Skills Auditadas e Validadas)

| ID da Skill | Nome Canônico | Domínio | Status |
| :--- | :--- | :---: | :---: |
| `agentic-coding-workflow` | agentic-coding-workflow | `automation` | `validated` |
| `agentlens` | agentlens | `automation` | `validated` |
| `agents-sdk` | agents-sdk | `automation` | `validated` |
| `ai-pdf-builder` | ai-pdf-builder | `automation` | `validated` |
| `airunway-aks-setup` | airunway-aks-setup | `automation` | `validated` |
| `appinsights-instrumentation` | appinsights-instrumentation | `automation` | `validated` |
| `apple-notes` | apple-notes | `automation` | `validated` |
| `ask-matt` | ask-matt | `automation` | `validated` |
| `aspnet-core` | aspnet-core | `automation` | `validated` |
| `assemblyai-transcribe` | assemblyai-transcribe | `automation` | `validated` |
| `async-pr-review` | async-pr-review | `automation` | `validated` |
| `autofix` | autofix | `automation` | `validated` |
| `azure-ai` | azure-ai | `automation` | `validated` |
| `azure-aigateway` | azure-aigateway | `automation` | `validated` |
| `azure-app-onboard` | azure-app-onboard | `automation` | `validated` |
| `azure-app-onboard-prereq` | azure-app-onboard-prereq | `automation` | `validated` |
| `azure-architecture-autopilot` | azure-architecture-autopilot | `automation` | `validated` |
| `azure-cloud-migrate` | azure-cloud-migrate | `automation` | `validated` |
| `azure-compliance` | azure-compliance | `automation` | `validated` |
| `azure-deploy` | azure-deploy | `automation` | `validated` |
| `azure-diagnostics` | azure-diagnostics | `automation` | `validated` |
| `azure-enterprise-infra-planner` | azure-enterprise-infra-planner | `automation` | `validated` |
| `azure-kubernetes` | azure-kubernetes | `automation` | `validated` |
| `azure-prepare` | azure-prepare | `automation` | `validated` |
| `azure-quotas` | azure-quotas | `automation` | `validated` |
| `azure-reliability` | azure-reliability | `automation` | `validated` |
| `azure-resource-lookup` | azure-resource-lookup | `automation` | `validated` |
| `azure-resource-visualizer` | azure-resource-visualizer | `automation` | `validated` |
| `azure-storage` | azure-storage | `automation` | `validated` |
| `azure-upgrade` | azure-upgrade | `automation` | `validated` |
| `azure-validate` | azure-validate | `automation` | `validated` |
| `babysit-pr` | babysit-pr | `automation` | `validated` |
| `bear-notes` | bear-notes | `automation` | `validated` |
| `bug-receipt` | bug-receipt | `automation` | `validated` |
| `build-evidence-map` | build-evidence-map | `automation` | `validated` |
| `cardputer-buddy` | cardputer-buddy | `automation` | `validated` |
| `caveman-commit` | caveman-commit | `automation` | `validated` |
| `caveman-compress` | caveman-compress | `automation` | `validated` |
| `caveman-help` | caveman-help | `automation` | `validated` |
| `caveman-review` | caveman-review | `automation` | `validated` |
| `changelog-generator` | changelog-generator | `automation` | `validated` |
| `ci` | ci-skill | `automation` | `validated` |
| `cli-creator` | cli-creator | `automation` | `validated` |
| `cloudflare` | cloudflare | `automation` | `validated` |
| `cloudflare-deploy` | cloudflare-deploy | `automation` | `validated` |
| `code-review` | code-review | `automation` | `validated` |
| `code-review-breaking-changes` | code-breaking-changes | `automation` | `validated` |
| `code-reviewer` | code-reviewer | `automation` | `validated` |
| `code-tour` | code-tour | `automation` | `validated` |
| `codegraph` | codegraph | `automation` | `validated` |
| `codex-pr-body` | codex-pr-body | `automation` | `validated` |
| `command-development` | Command Development | `automation` | `validated` |
| `competitive-ads-extractor` | competitive-ads-extractor | `automation` | `validated` |
| `computer-use` | computer-use | `automation` | `validated` |
| `copilot-pr-autopilot` | copilot-pr-autopilot | `automation` | `validated` |
| `customize` | customize | `automation` | `validated` |
| `desktop-brand-builder` | desktop-brand-builder | `automation` | `validated` |
| `dnr-hunt` | dnr-hunt | `automation` | `validated` |
| `dnr-respond` | dnr-respond | `automation` | `validated` |
| `docs-changelog` | docs-changelog | `automation` | `validated` |
| `docs-update-from-diff` | docs-update-from-diff | `automation` | `validated` |
| `docs-writer` | docs-writer | `automation` | `validated` |
| `domain-name-brainstormer` | domain-name-brainstormer | `automation` | `validated` |
| `durable-objects` | durable-objects | `automation` | `validated` |
| `email-management-expert` | email-management-expert | `automation` | `validated` |
| `entra-app-registration` | entra-app-registration | `automation` | `validated` |
| `explore-code` | explore-code | `automation` | `validated` |
| `find-simplifications` | find-simplifications | `automation` | `validated` |
| `find-skills` | find-skills | `automation` | `validated` |
| `focus-deep-work` | focus-deep-work | `automation` | `validated` |
| `gen-changelog` | gen-changelog | `automation` | `validated` |
| `gen-changesets` | gen-changesets | `automation` | `validated` |
| `gen-docs` | gen-docs | `automation` | `validated` |
| `gen-rust` | gen-rust | `automation` | `validated` |
| `get-focus-mode` | get-focus-mode | `automation` | `validated` |
| `gh-address-comments` | gh-address-comments | `automation` | `validated` |
| `gh-fix-ci` | gh-fix-ci | `automation` | `validated` |
| `git-commit` | git-commit | `automation` | `validated` |
| `github-actions-ci-investigator` | GitHub Actions CI Investigator | `automation` | `validated` |
| `github-issue-creator` | github-issue-creator | `automation` | `validated` |
| `golang-code-style` | golang-code-style | `automation` | `validated` |
| `golang-design-patterns` | golang-design-patterns | `automation` | `validated` |
| `golang-error-handling` | golang-error-handling | `automation` | `validated` |
| `golang-performance` | golang-performance | `automation` | `validated` |
| `google-agents-cli-deploy` | google-agents-cli-deploy | `automation` | `validated` |
| `google-agents-cli-scaffold` | google-agents-cli-scaffold | `automation` | `validated` |
| `gws-calendar` | gws-calendar | `automation` | `validated` |
| `gws-calendar-agenda` | gws-calendar-agenda | `automation` | `validated` |
| `gws-calendar-insert` | gws-calendar-insert | `automation` | `validated` |
| `gws-docs` | gws-docs | `automation` | `validated` |
| `gws-docs-write` | gws-docs-write | `automation` | `validated` |
| `gws-drive` | gws-drive | `automation` | `validated` |
| `gws-gmail` | gws-gmail | `automation` | `validated` |
| `gws-gmail-triage` | gws-gmail-triage | `automation` | `validated` |
| `gws-shared` | gws-shared | `automation` | `validated` |
| `gws-tasks` | gws-tasks | `automation` | `validated` |
| `hyperframes-cli` | hyperframes-cli | `automation` | `validated` |
| `hyperframes-registry` | hyperframes-registry | `automation` | `validated` |
| `incremental-backfill-idempotency` | incremental-backfill-idempotency | `automation` | `validated` |
| `instaantigravity-automation-engine` | instaantigravity-automation-engine | `automation` | `validated` |
| `instagram-analytics-advisor` | instagram-analytics-advisor | `automation` | `validated` |
| `instagram-creator-assistant` | instagram-creator-assistant | `automation` | `validated` |
| `instagram-messaging-handler` | instagram-messaging-handler | `automation` | `validated` |
| `instagram-moderation-sentinel` | instagram-moderation-sentinel | `automation` | `validated` |
| `internal-comms` | internal-comms | `automation` | `validated` |
| `invoice-organizer` | invoice-organizer | `automation` | `validated` |
| `jira` | jira | `automation` | `validated` |
| `kubernetes-helm` | kubernetes-helm | `automation` | `validated` |
| `lark-approval` | lark-approval | `automation` | `validated` |
| `lark-attendance` | lark-attendance | `automation` | `validated` |
| `lark-calendar` | lark-calendar | `automation` | `validated` |
| `lark-contact` | lark-contact | `automation` | `validated` |
| `lark-event` | lark-event | `automation` | `validated` |
| `lark-mail` | lark-mail | `automation` | `validated` |
| `lark-okr` | lark-okr | `automation` | `validated` |
| `lark-openapi-explorer` | lark-openapi-explorer | `automation` | `validated` |
| `lark-shared` | lark-shared | `automation` | `validated` |
| `lark-skill-maker` | lark-skill-maker | `automation` | `validated` |
| `lark-task` | lark-task | `automation` | `validated` |
| `lark-wiki` | lark-wiki | `automation` | `validated` |
| `lark-workflow-meeting-summary` | lark-workflow-meeting-summary | `automation` | `validated` |
| `lark-workflow-standup-report` | lark-workflow-standup-report | `automation` | `validated` |
| `lighthouse-ci` | lighthouse-ci | `automation` | `validated` |
| `linkedin-inbox` | linkedin-inbox | `automation` | `validated` |
| `meeting-insights-analyzer` | meeting-insights-analyzer | `automation` | `validated` |
| `memory-leak-debug` | memory-leak-debug | `automation` | `validated` |
| `morning-email-rollup` | morning-email-rollup | `automation` | `validated` |
| `n8n-deterministic-workflow-guard` | n8n-deterministic-workflow-guard | `automation` | `validated` |
| `netlify-deploy` | netlify-deploy | `automation` | `validated` |
| `no-nonsense-tasks` | no-nonsense-tasks | `automation` | `validated` |
| `notebooklm-2` | notebooklm-2 | `automation` | `validated` |
| `notebooklm-cli` | notebooklm-cli | `automation` | `validated` |
| `omnifocus` | omnifocus | `automation` | `validated` |
| `omnifocus-2` | omnifocus-2 | `automation` | `validated` |
| `orca-cli` | orca-cli | `automation` | `validated` |
| `patch` | patch | `automation` | `validated` |
| `playwright` | playwright | `automation` | `validated` |
| `poka-yoke` | poka-yoke | `automation` | `validated` |
| `pr-address-comments` | pr-address-comments | `automation` | `validated` |
| `pr-commit-workflow` | pr-commit-workflow | `automation` | `validated` |
| `pr-creator` | pr-creator | `automation` | `validated` |
| `pr-to-video` | pr-to-video | `automation` | `validated` |
| `pre-changelog` | pre-changelog | `automation` | `validated` |
| `prepare-pr` | prepare-pr | `automation` | `validated` |
| `project-manager` | project-manager | `automation` | `validated` |
| `public-adoption-citation-metrics-apis` | public-adoption-citation-metrics-apis | `automation` | `validated` |
| `public-ats-job-board-apis` | public-ats-job-board-apis | `automation` | `validated` |
| `pull-request` | pull-request | `automation` | `validated` |
| `python-appservice-deploy` | python-appservice-deploy | `automation` | `validated` |
| `python-pypi-package-builder` | python-pypi-package-builder | `automation` | `validated` |
| `quickstart` | quickstart | `automation` | `validated` |
| `receipts` | receipts | `automation` | `validated` |
| `release` | release | `automation` | `validated` |
| `render-deploy` | render-deploy | `automation` | `validated` |
| `repo-hygiene` | repo-hygiene | `automation` | `validated` |
| `resolving-merge-conflicts` | resolving-merge-conflicts | `automation` | `validated` |
| `review-duplication` | review-duplication | `automation` | `validated` |
| `safe-debug` | safe-debug | `automation` | `validated` |
| `sample-plugin` | sample-plugin | `automation` | `validated` |
| `scaffold-exercises` | scaffold-exercises | `automation` | `validated` |
| `screenshot` | screenshot | `automation` | `validated` |
| `seam-craft` | seam-craft | `automation` | `validated` |
| `security-ownership-map` | security-ownership-map | `automation` | `validated` |
| `self-healing-ci-remediation` | self-healing-ci-remediation | `automation` | `validated` |
| `sentry` | sentry | `automation` | `validated` |
| `setup-pre-commit` | setup-pre-commit | `automation` | `validated` |
| `simplify` | simplify | `automation` | `validated` |
| `skill-installer` | skill-installer | `automation` | `validated` |
| `structured-debugging` | structured-debugging | `automation` | `validated` |
| `sync-changelog` | sync-changelog | `automation` | `validated` |
| `tacoclip` | tacoclip | `automation` | `validated` |
| `tacoclip-editor` | tacoclip-editor | `automation` | `validated` |
| `tacoclip-territorio` | tacoclip-territorio | `automation` | `validated` |
| `tailored-resume-generator` | tailored-resume-generator | `automation` | `validated` |
| `task` | task | `automation` | `validated` |
| `terminal-capture` | terminal-capture | `automation` | `validated` |
| `terraform-azurerm-set-diff-analyzer` | terraform-azurerm-set-diff-analyzer | `automation` | `validated` |
| `tmux-real-user-testing` | tmux-real-user-testing | `automation` | `validated` |
| `to-tickets` | to-tickets | `automation` | `validated` |
| `translate-docs` | translate-docs | `automation` | `validated` |
| `triage` | triage | `automation` | `validated` |
| `twitter-algorithm-optimizer` | twitter-algorithm-optimizer | `automation` | `validated` |
| `update-v8-version` | update-v8-version | `automation` | `validated` |
| `vercel-deploy` | vercel-deploy | `automation` | `validated` |
| `vercel-optimize` | vercel-optimize | `automation` | `validated` |
| `verify-pr` | verify-pr | `automation` | `validated` |
| `voicenotes` | voicenotes | `automation` | `validated` |
| `winui-app` | winui-app | `automation` | `validated` |
| `workers-best-practices` | workers-best-practices | `automation` | `validated` |
| `worktree-status` | worktree-status | `automation` | `validated` |
| `writing-rules` | Writing Hookify Rules | `automation` | `validated` |
| `yeet` | yeet | `automation` | `validated` |
| `zero-downtime-database-migration` | zero-downtime-database-migration | `automation` | `validated` |

## 4. Invariantes de Execução
1. **Contratos Zod Estritos:** Validação de entradas e saídas antes e após a execução.
2. **Isolamento de Efeitos:** Execução idempotente sem poluição do estado global.
3. **Resiliência e Fallback:** Circuit breaker configurado com teto de 3 retentativas.
