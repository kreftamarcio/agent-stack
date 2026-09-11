---
name: "q1-automation-workflows-1"
description: "Hub de automações orientadas a eventos, agendadores, cron jobs, filas de execução e background workers."
category: "Documents, Automation & Office"
score: 90.0
rank: 500
version: "1.0.0"
author: "Q1 Agent Stack & Ecosystem"
---

# q1-automation-workflows-1

## Quando Usar / Triggers de Ativação
Esta habilidade é ativada em pipelines autônomos quando identificada a intenção funcional correspondente.

## Contratos Zod & Circuit Breakers
- maxAttempts: 3
- timeoutMs: 120000
- evidenceRequired: true

## Descrição e Fluxo Operacional
# ⚡ Q1 Workflows, Schedulers & Background Tasks

## 1. Quando usar (Triggers de Ativação)
- Ative para criação e manutenção de workflows, agendamentos, queues e execução em segundo plano.
- Total de habilidades especializadas indexadas neste Hub: **310 skills**.
- Execução orientada a contratos Zod, garantindo determinismo, idempotência e ausência de efeitos colaterais.

## 2. Visão Geral e Arquitetura
```mermaid
graph LR
    User([Chamada de Agente]) --> Hub[Q1-AUTOMATION-WORKFLOWS-1]
    Hub --> Router[Roteador Semântico / Intent Matcher]
    Router --> Catalog[Catálogo de 310 Habilidades]
    Catalog --> Executor[Execução Idempotente com Circuit Breaker <= 3]
```

## 3. Catálogo de Habilidades (310 Skills Auditadas e Validadas)

| ID da Skill | Nome Canônico | Domínio | Status |
| :--- | :--- | :---: | :---: |
| `adobe-illustrator-scripting` | adobe-illustrator-scripting | `automation` | `validated` |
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
| `3d-games` | 3d-games | `automation` | `validated` |
| `accesslint-diff` | accesslint-diff | `automation` | `validated` |
| `active-directory-attacks` | active-directory-attacks | `automation` | `validated` |
| `add-app-clip` | add-app-clip | `automation` | `validated` |
| `add-educational-comments` | add-educational-comments | `automation` | `validated` |
| `address-github-comments` | address-github-comments | `automation` | `validated` |
| `adhx` | adhx | `automation` | `validated` |
| `aegisops-ai` | aegisops-ai | `automation` | `validated` |
| `agent-framework-azure-ai-py` | agent-framework-azure-ai-py | `automation` | `validated` |
| `agentic-workflows` | agentic-workflows | `automation` | `validated` |
| `agents-v2-py` | agents-v2-py | `automation` | `validated` |
| `agy-delegate` | agy-delegate | `automation` | `validated` |
| `ai-ready` | ai-ready | `automation` | `validated` |
| `alex` | alex | `automation` | `validated` |
| `alpha-vantage` | alpha-vantage | `automation` | `validated` |
| `android-cli` | android-cli | `automation` | `validated` |
| `android-dev` | android-dev | `automation` | `validated` |
| `angular` | angular | `automation` | `validated` |
| `angular-best-practices` | angular-best-practices | `automation` | `validated` |
| `angular-migration` | angular-migration | `automation` | `validated` |
| `anti-sleep` | anti-sleep | `automation` | `validated` |
| `antigravity-maintainer-batch-release` | antigravity-maintainer-batch-release | `automation` | `validated` |
| `anywrite` | anywrite | `automation` | `validated` |
| `api-analyzer` | api-analyzer | `automation` | `validated` |
| `api-and-interface-design` | api-and-interface-design | `automation` | `validated` |
| `api-design-principles` | api-design-principles | `automation` | `validated` |
| `api-designer` | api-designer | `automation` | `validated` |
| `api-documentation` | api-documentation | `automation` | `validated` |
| `api-documentation-generator` | api-documentation-generator | `automation` | `validated` |
| `api-documenter` | api-documenter | `automation` | `validated` |
| `api-endpoint-builder` | api-endpoint-builder | `automation` | `validated` |
| `api-fuzzing-bug-bounty` | api-fuzzing-bug-bounty | `automation` | `validated` |
| `api-integration` | api-integration | `automation` | `validated` |
| `api-onboarding` | api-onboarding | `automation` | `validated` |
| `api-patterns` | api-patterns | `automation` | `validated` |
| `api-rate-limit-handler` | api-rate-limit-handler | `automation` | `validated` |
| `api-sdk-generator` | api-sdk-generator | `automation` | `validated` |
| `api-security` | api-security | `automation` | `validated` |
| `api-testing-observability-api-mock` | api-testing-observability-api-mock | `automation` | `validated` |
| `apify-actor-development` | apify-actor-development | `automation` | `validated` |
| `apify-actorization` | apify-actorization | `automation` | `validated` |
| `apk-reverse` | apk-reverse | `automation` | `validated` |
| `app-builder` | app-builder | `automation` | `validated` |
| `app-store-changelog` | app-store-changelog | `automation` | `validated` |
| `appdeploy` | appdeploy | `automation` | `validated` |
| `appium-skill` | appium-skill | `automation` | `validated` |
| `apple-container` | apple-container | `automation` | `validated` |
| `applicationinsights-web-ts` | applicationinsights-web-ts | `automation` | `validated` |
| `architect-review` | architect-review | `automation` | `validated` |
| `architecture-decision-records` | architecture-decision-records | `automation` | `validated` |
| `arduino-azure-iot-edge-integration` | arduino-azure-iot-edge-integration | `automation` | `validated` |
| `arize-annotation` | arize-annotation | `automation` | `validated` |
| `arize-trace` | arize-trace | `automation` | `validated` |
| `ask-copilot` | ask-copilot | `automation` | `validated` |
| `aspire` | aspire | `automation` | `validated` |
| `aspnet-minimal-api-openapi` | aspnet-minimal-api-openapi | `automation` | `validated` |
| `async-python-patterns` | async-python-patterns | `automation` | `validated` |
| `atlas-cloud-media` | atlas-cloud-media | `automation` | `validated` |
| `auto-pr` | auto-pr | `automation` | `validated` |
| `autoresearch` | autoresearch | `automation` | `validated` |
| `aws-agentic-ai` | aws-agentic-ai | `automation` | `validated` |
| `aws-cdk-development` | aws-cdk-development | `automation` | `validated` |
| `aws-cdk-python-setup` | aws-cdk-python-setup | `automation` | `validated` |
| `aws-cloudwatch-investigation` | aws-cloudwatch-investigation | `automation` | `validated` |
| `aws-cost-cleanup` | aws-cost-cleanup | `automation` | `validated` |
| `aws-cost-operations` | aws-cost-operations | `automation` | `validated` |
| `aws-cost-optimize` | aws-cost-optimize | `automation` | `validated` |
| `aws-cost-optimizer` | aws-cost-optimizer | `automation` | `validated` |
| `aws-iam-best-practices` | aws-iam-best-practices | `automation` | `validated` |
| `aws-mcp-setup` | aws-mcp-setup | `automation` | `validated` |
| `aws-penetration-testing` | aws-penetration-testing | `automation` | `validated` |
| `aws-resource-health-diagnose` | aws-resource-health-diagnose | `automation` | `validated` |
| `aws-resource-query` | aws-resource-query | `automation` | `validated` |
| `aws-serverless` | aws-serverless | `automation` | `validated` |
| `aws-serverless-eda` | aws-serverless-eda | `automation` | `validated` |
| `aws-skills` | aws-skills | `automation` | `validated` |
| `aws-sst-development` | aws-sst-development | `automation` | `validated` |
| `aws-well-architected-review` | aws-well-architected-review | `automation` | `validated` |
| `az-cost-optimize` | az-cost-optimize | `automation` | `validated` |
| `azd-deployment` | azd-deployment | `automation` | `validated` |
| `azure-ai-agents-persistent-java` | azure-ai-agents-persistent-java | `automation` | `validated` |
| `azure-ai-anomalydetector-java` | azure-ai-anomalydetector-java | `automation` | `validated` |
| `azure-ai-contentsafety-java` | azure-ai-contentsafety-java | `automation` | `validated` |
| `azure-ai-contentsafety-py` | azure-ai-contentsafety-py | `automation` | `validated` |
| `azure-ai-contentsafety-ts` | azure-ai-contentsafety-ts | `automation` | `validated` |
| `azure-ai-contentunderstanding-py` | azure-ai-contentunderstanding-py | `automation` | `validated` |
| `azure-ai-document-intelligence-dotnet` | azure-ai-document-intelligence-dotnet | `automation` | `validated` |
| `azure-ai-document-intelligence-ts` | azure-ai-document-intelligence-ts | `automation` | `validated` |
| `azure-ai-formrecognizer-java` | azure-ai-formrecognizer-java | `automation` | `validated` |
| `azure-ai-language-conversations-py` | azure-ai-language-conversations-py | `automation` | `validated` |
| `azure-ai-ml-py` | azure-ai-ml-py | `automation` | `validated` |
| `azure-ai-openai-dotnet` | azure-ai-openai-dotnet | `automation` | `validated` |
| `azure-ai-projects-java` | azure-ai-projects-java | `automation` | `validated` |
| `azure-ai-projects-py` | azure-ai-projects-py | `automation` | `validated` |
| `azure-ai-textanalytics-py` | azure-ai-textanalytics-py | `automation` | `validated` |
| `azure-ai-transcription-py` | azure-ai-transcription-py | `automation` | `validated` |
| `azure-ai-translation-document-py` | azure-ai-translation-document-py | `automation` | `validated` |
| `azure-ai-translation-text-py` | azure-ai-translation-text-py | `automation` | `validated` |
| `azure-ai-translation-ts` | azure-ai-translation-ts | `automation` | `validated` |
| `azure-ai-vision-imageanalysis-java` | azure-ai-vision-imageanalysis-java | `automation` | `validated` |
| `azure-ai-vision-imageanalysis-py` | azure-ai-vision-imageanalysis-py | `automation` | `validated` |
| `azure-ai-voicelive-dotnet` | azure-ai-voicelive-dotnet | `automation` | `validated` |
| `azure-ai-voicelive-java` | azure-ai-voicelive-java | `automation` | `validated` |
| `azure-ai-voicelive-py` | azure-ai-voicelive-py | `automation` | `validated` |
| `azure-ai-voicelive-ts` | azure-ai-voicelive-ts | `automation` | `validated` |
| `azure-appconfiguration-java` | azure-appconfiguration-java | `automation` | `validated` |
| `azure-appconfiguration-py` | azure-appconfiguration-py | `automation` | `validated` |
| `azure-appconfiguration-ts` | azure-appconfiguration-ts | `automation` | `validated` |
| `azure-communication-callautomation-java` | azure-communication-callautomation-java | `automation` | `validated` |
| `azure-communication-callingserver-java` | azure-communication-callingserver-java | `automation` | `validated` |
| `azure-communication-chat-java` | azure-communication-chat-java | `automation` | `validated` |
| `azure-communication-sms-java` | azure-communication-sms-java | `automation` | `validated` |
| `azure-compute` | azure-compute | `automation` | `validated` |
| `azure-compute-batch-java` | azure-compute-batch-java | `automation` | `validated` |
| `azure-container-registry-cli` | azure-container-registry-cli | `automation` | `validated` |
| `azure-containerregistry-py` | azure-containerregistry-py | `automation` | `validated` |

## 4. Invariantes de Execução
1. **Contratos Zod Estritos:** Validação de entradas e saídas antes e após a execução.
2. **Isolamento de Efeitos:** Execução idempotente sem poluição do estado global.
3. **Resiliência e Fallback:** Circuit breaker configurado com teto de 3 retentativas.
