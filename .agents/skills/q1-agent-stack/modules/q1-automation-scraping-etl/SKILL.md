---
name: "q1-automation-scraping-etl"
description: "Hub de extração de dados da web, crawlers resilientes, parsing de documentos (PDF, DOCX, HTML) e pipelines de extração."
category: "Documents, Automation & Office"
score: 90.0
rank: 500
version: "1.0.0"
author: "Q1 Agent Stack & Ecosystem"
---

# q1-automation-scraping-etl

## Quando Usar / Triggers de Ativação
Esta habilidade é ativada em pipelines autônomos quando identificada a intenção funcional correspondente.

## Contratos Zod & Circuit Breakers
- maxAttempts: 3
- timeoutMs: 120000
- evidenceRequired: true

## Descrição e Fluxo Operacional
# 🕷️ Q1 Web Scraping, Crawlers & Data Extraction Hub

## 1. Quando usar (Triggers de Ativação)
- Ative para web scraping, extração de dados brutos, normalização de documentos e crawlers.
- Total de habilidades especializadas indexadas neste Hub: **310 skills**.
- Execução orientada a contratos Zod, garantindo determinismo, idempotência e ausência de efeitos colaterais.

## 2. Visão Geral e Arquitetura
```mermaid
graph LR
    User([Chamada de Agente]) --> Hub[Q1-AUTOMATION-SCRAPING-ETL]
    Hub --> Router[Roteador Semântico / Intent Matcher]
    Router --> Catalog[Catálogo de 310 Habilidades]
    Catalog --> Executor[Execução Idempotente com Circuit Breaker <= 3]
```

## 3. Catálogo de Habilidades (310 Skills Auditadas e Validadas)

| ID da Skill | Nome Canônico | Domínio | Status |
| :--- | :--- | :---: | :---: |
| `electron-development` | electron-development | `automation` | `validated` |
| `elixir` | elixir | `automation` | `validated` |
| `emergency-card` | emergency-card | `automation` | `validated` |
| `environment-setup-guide` | environment-setup-guide | `automation` | `validated` |
| `error-debugging-error-analysis` | error-debugging-error-analysis | `automation` | `validated` |
| `error-diagnostics-error-analysis` | error-diagnostics-error-analysis | `automation` | `validated` |
| `error-diagnostics-smart-debug` | error-diagnostics-smart-debug | `automation` | `validated` |
| `error-handling-patterns` | error-handling-patterns | `automation` | `validated` |
| `event-sourcing-architect` | event-sourcing-architect | `automation` | `validated` |
| `evolution` | evolution | `automation` | `validated` |
| `exa-search` | exa-search | `automation` | `validated` |
| `explain-like-socrates` | explain-like-socrates | `automation` | `validated` |
| `expo-api-routes` | expo-api-routes | `automation` | `validated` |
| `expo-app-clip` | expo-app-clip | `automation` | `validated` |
| `expo-brownfield` | expo-brownfield | `automation` | `validated` |
| `expo-cicd-workflows` | expo-cicd-workflows | `automation` | `validated` |
| `expo-deployment` | expo-deployment | `automation` | `validated` |
| `expo-dev-client` | expo-dev-client | `automation` | `validated` |
| `expo-examples` | expo-examples | `automation` | `validated` |
| `expo-migrate-module` | expo-migrate-module | `automation` | `validated` |
| `expo-module` | expo-module | `automation` | `validated` |
| `expo-observe` | expo-observe | `automation` | `validated` |
| `expo-project-structure` | expo-project-structure | `automation` | `validated` |
| `expo-skill-feedback` | expo-skill-feedback | `automation` | `validated` |
| `expo-upgrade` | expo-upgrade | `automation` | `validated` |
| `extension-to-functions-codebase` | extension-to-functions-codebase | `automation` | `validated` |
| `eyeball` | eyeball | `automation` | `validated` |
| `faf-context` | faf-context | `automation` | `validated` |
| `faf-go` | faf-go | `automation` | `validated` |
| `faf-wizard` | faf-wizard | `automation` | `validated` |
| `fastapi-pro` | fastapi-pro | `automation` | `validated` |
| `fastapi-router-py` | fastapi-router-py | `automation` | `validated` |
| `fastapi-templates` | fastapi-templates | `automation` | `validated` |
| `fedora-hyprland-installer` | fedora-hyprland-installer | `automation` | `validated` |
| `find-matching-tenders` | find-matching-tenders | `automation` | `validated` |
| `finishing-a-development-branch` | finishing-a-development-branch | `automation` | `validated` |
| `firebase-ai-logic-basics` | firebase-ai-logic-basics | `automation` | `validated` |
| `firebase-app-hosting-basics` | firebase-app-hosting-basics | `automation` | `validated` |
| `firebase-data-connect-basics` | firebase-data-connect | `automation` | `validated` |
| `firebase-firestore` | firebase-firestore | `automation` | `validated` |
| `firebase-hosting-basics` | firebase-hosting-basics | `automation` | `validated` |
| `firebase-remote-config-basics` | firebase-remote-config-basics | `automation` | `validated` |
| `firecrawl-build` | firecrawl-build | `automation` | `validated` |
| `firecrawl-build-interact` | firecrawl-build-interact | `automation` | `validated` |
| `firecrawl-build-onboarding` | firecrawl-build-onboarding | `automation` | `validated` |
| `firecrawl-build-scrape` | firecrawl-build-scrape | `automation` | `validated` |
| `firecrawl-build-search` | firecrawl-build-search | `automation` | `validated` |
| `firecrawl-competitive-intel` | firecrawl-competitive-intel | `automation` | `validated` |
| `firecrawl-crawl` | firecrawl-crawl | `automation` | `validated` |
| `firecrawl-developer-index` | firecrawl-developer-index | `automation` | `validated` |
| `firecrawl-download` | firecrawl-download | `automation` | `validated` |
| `firecrawl-interact` | firecrawl-interact | `automation` | `validated` |
| `firecrawl-map` | firecrawl-map | `automation` | `validated` |
| `firecrawl-research-index` | firecrawl-research-index | `automation` | `validated` |
| `firecrawl-scraper` | firecrawl-scraper | `automation` | `validated` |
| `firecrawl-search` | firecrawl-search | `automation` | `validated` |
| `firmware-pentest` | firmware-pentest | `automation` | `validated` |
| `flowstudio-power-automate-build` | flowstudio-power-automate-build | `automation` | `validated` |
| `flowstudio-power-automate-mcp` | flowstudio-power-automate-mcp | `automation` | `validated` |
| `folder-structure-blueprint-generator` | folder-structure-blueprint-generator | `automation` | `validated` |
| `fp-async` | fp-async | `automation` | `validated` |
| `fp-backend` | fp-backend | `automation` | `validated` |
| `fp-either-ref` | fp-either-ref | `automation` | `validated` |
| `fp-errors` | fp-errors | `automation` | `validated` |
| `fp-option-ref` | fp-option-ref | `automation` | `validated` |
| `fp-pipe-ref` | fp-pipe-ref | `automation` | `validated` |
| `fp-pragmatic` | fp-pragmatic | `automation` | `validated` |
| `fp-refactor` | fp-refactor | `automation` | `validated` |
| `fp-taskeither-ref` | fp-taskeither-ref | `automation` | `validated` |
| `fp-ts-errors` | fp-ts-errors | `automation` | `validated` |
| `fp-ts-pragmatic` | fp-ts-pragmatic | `automation` | `validated` |
| `fp-types-ref` | fp-types-ref | `automation` | `validated` |
| `free-tier-strategy` | free-tier-strategy | `automation` | `validated` |
| `freecad-scripts` | freecad-scripts | `automation` | `validated` |
| `from-the-other-side-vega` | from-the-other-side-vega | `automation` | `validated` |
| `frontend-lighthouse` | frontend-lighthouse | `automation` | `validated` |
| `gcp-cloud-run` | gcp-cloud-run | `automation` | `validated` |
| `gdb-cli` | gdb-cli | `automation` | `validated` |
| `gem-devops-guidelines` | gem-devops-guidelines | `automation` | `validated` |
| `gemini-deep-research` | gemini-deep-research | `automation` | `validated` |
| `gen-specs-as-issues` | gen-specs-as-issues | `automation` | `validated` |
| `generate-custom-instructions-from-codebase` | generate-custom-instructions-from-codebase | `automation` | `validated` |
| `gh-attach` | gh-attach | `automation` | `validated` |
| `gh-image` | gh-image | `automation` | `validated` |
| `gh-review-requests` | gh-review-requests | `automation` | `validated` |
| `git-advanced-workflows` | git-advanced-workflows | `automation` | `validated` |
| `git-flow-branch-creator` | git-flow-branch-creator | `automation` | `validated` |
| `git-hooks-automation` | git-hooks-automation | `automation` | `validated` |
| `git-pr-review` | git-pr-review | `automation` | `validated` |
| `git-pr-workflows-git-workflow` | git-pr-workflows-git-workflow | `automation` | `validated` |
| `git-pr-workflows-onboard` | git-pr-workflows-onboard | `automation` | `validated` |
| `git-pr-workflows-pr-enhance` | git-pr-workflows-pr-enhance | `automation` | `validated` |
| `git-pushing` | git-pushing | `automation` | `validated` |
| `git-workflow-and-versioning` | git-workflow-and-versioning | `automation` | `validated` |
| `github` | github | `automation` | `validated` |
| `github-actions-advanced` | github-actions-advanced | `automation` | `validated` |
| `github-actions-debugger` | github-actions-debugger | `automation` | `validated` |
| `github-actions-efficiency` | github-actions-efficiency | `automation` | `validated` |
| `github-actions-hardening` | github-actions-hardening | `automation` | `validated` |
| `github-actions-runtime-upgrade-conventions` | github-actions-runtime-upgrade-conventions | `automation` | `validated` |
| `github-actions-templates` | github-actions-templates | `automation` | `validated` |
| `github-automation` | github-automation | `automation` | `validated` |
| `github-codespaces-efficiency` | github-codespaces-efficiency | `automation` | `validated` |
| `github-copilot-starter` | github-copilot-starter | `automation` | `validated` |
| `github-issues` | github-issues | `automation` | `validated` |
| `github-presence` | github-presence | `automation` | `validated` |
| `github-release` | github-release | `automation` | `validated` |
| `github-workflow-automation` | github-workflow-automation | `automation` | `validated` |
| `gitlab-ci-patterns` | gitlab-ci-patterns | `automation` | `validated` |
| `gitmoji` | gitmoji | `automation` | `validated` |
| `gitops-workflow` | gitops-workflow | `automation` | `validated` |
| `glmocr` | glmocr | `automation` | `validated` |
| `glmocr-formula` | glmocr-formula | `automation` | `validated` |
| `glmocr-handwriting` | glmocr-handwriting | `automation` | `validated` |
| `glmocr-table` | glmocr-table | `automation` | `validated` |
| `gmail-automation` | gmail-automation | `automation` | `validated` |
| `go-concurrency-patterns` | go-concurrency-patterns | `automation` | `validated` |
| `go-rust-reverse` | go-rust-reverse | `automation` | `validated` |
| `godot-gdscript-patterns` | godot-gdscript-patterns | `automation` | `validated` |
| `golang-cli` | golang-cli | `automation` | `validated` |
| `golang-concurrency` | golang-concurrency | `automation` | `validated` |
| `golang-context` | golang-context | `automation` | `validated` |
| `golang-continuous-integration` | golang-continuous-integration | `automation` | `validated` |
| `golang-data-structures` | golang-data-structures | `automation` | `validated` |
| `golang-dependency-injection` | golang-dependency-injection | `automation` | `validated` |
| `golang-dependency-management` | golang-dependency-management | `automation` | `validated` |
| `golang-documentation` | golang-documentation | `automation` | `validated` |
| `golang-google-wire` | golang-google-wire | `automation` | `validated` |
| `golang-gopls` | golang-gopls | `automation` | `validated` |
| `golang-graphql` | golang-graphql | `automation` | `validated` |
| `golang-grpc` | golang-grpc | `automation` | `validated` |
| `golang-how-to` | golang-how-to | `automation` | `validated` |
| `golang-lint` | golang-lint | `automation` | `validated` |
| `golang-modernize` | golang-modernize | `automation` | `validated` |
| `golang-observability` | golang-observability | `automation` | `validated` |
| `golang-pkg-go-dev` | golang-pkg-go-dev | `automation` | `validated` |
| `golang-popular-libraries` | golang-popular-libraries | `automation` | `validated` |
| `golang-project-layout` | golang-project-layout | `automation` | `validated` |
| `golang-refactoring` | golang-refactoring | `automation` | `validated` |
| `golang-safety` | golang-safety | `automation` | `validated` |
| `golang-samber-do` | golang-samber-do | `automation` | `validated` |
| `golang-samber-hot` | golang-samber-hot | `automation` | `validated` |
| `golang-samber-lo` | golang-samber-lo | `automation` | `validated` |
| `golang-samber-mo` | golang-samber-mo | `automation` | `validated` |
| `golang-samber-oops` | golang-samber-oops | `automation` | `validated` |
| `golang-samber-ro` | golang-samber-ro | `automation` | `validated` |
| `golang-samber-slog` | golang-samber-slog | `automation` | `validated` |
| `golang-spf13-cobra` | golang-spf13-cobra | `automation` | `validated` |
| `golang-spf13-viper` | golang-spf13-viper | `automation` | `validated` |
| `golang-stay-updated` | golang-stay-updated | `automation` | `validated` |
| `golang-swagger` | golang-swagger | `automation` | `validated` |
| `golang-troubleshooting` | golang-troubleshooting | `automation` | `validated` |
| `golang-uber-dig` | golang-uber-dig | `automation` | `validated` |
| `golang-uber-fx` | golang-uber-fx | `automation` | `validated` |
| `google-calendar-automation` | google-calendar-automation | `automation` | `validated` |
| `google-docs-automation` | google-docs-automation | `automation` | `validated` |
| `google-drive-automation` | google-drive-automation | `automation` | `validated` |
| `graceful-shutdown` | graceful-shutdown | `automation` | `validated` |
| `grafana-dashboards` | grafana-dashboards | `automation` | `validated` |
| `graphql-schema` | graphql-schema | `automation` | `validated` |
| `grpc-golang` | grpc-golang | `automation` | `validated` |
| `gtm-developer-ecosystem` | gtm-developer-ecosystem | `automation` | `validated` |
| `gws-chat` | gws-chat | `automation` | `validated` |
| `gws-chat-send` | gws-chat-send | `automation` | `validated` |
| `gws-events` | gws-events | `automation` | `validated` |
| `gws-events-subscribe` | gws-events-subscribe | `automation` | `validated` |
| `gws-forms` | gws-forms | `automation` | `validated` |
| `gws-gmail-read` | gws-gmail-read | `automation` | `validated` |
| `gws-keep` | gws-keep | `automation` | `validated` |
| `gws-meet` | gws-meet | `automation` | `validated` |
| `gws-modelarmor` | gws-modelarmor | `automation` | `validated` |
| `gws-modelarmor-create-template` | gws-modelarmor-create-template | `automation` | `validated` |
| `gws-modelarmor-sanitize-response` | gws-modelarmor-sanitize-response | `automation` | `validated` |
| `gws-people` | gws-people | `automation` | `validated` |
| `gws-script` | gws-script | `automation` | `validated` |
| `gws-script-push` | gws-script-push | `automation` | `validated` |
| `gws-workflow` | gws-workflow | `automation` | `validated` |
| `gws-workflow-file-announce` | gws-workflow-file-announce | `automation` | `validated` |
| `gws-workflow-meeting-prep` | gws-workflow-meeting-prep | `automation` | `validated` |
| `hasdata` | hasdata | `automation` | `validated` |
| `hasdata-cli` | hasdata-cli | `automation` | `validated` |
| `hf-cloud-aws-context-discovery` | hf-cloud-aws-context-discovery | `automation` | `validated` |
| `hf-cloud-python-env-setup` | hf-cloud-python-env-setup | `automation` | `validated` |
| `hf-cloud-sagemaker-deployment-planner` | hf-cloud-sagemaker-deployment-planner | `automation` | `validated` |
| `hf-cloud-sagemaker-iam-preflight` | hf-cloud-sagemaker-iam-preflight | `automation` | `validated` |
| `hf-cloud-sagemaker-production-defaults` | hf-cloud-sagemaker-production-defaults | `automation` | `validated` |
| `hf-cloud-serving-image-selection` | hf-cloud-serving-image-selection | `automation` | `validated` |
| `higgsfield-websites` | higgsfield-websites | `automation` | `validated` |
| `hono` | hono | `automation` | `validated` |
| `horizontal-scaling` | qdrant-horizontal-scaling | `automation` | `validated` |
| `hosted-agents-v2-py` | hosted-agents-v2-py | `automation` | `validated` |
| `hubspot-automation` | hubspot-automation | `automation` | `validated` |
| `hubspot-integration` | hubspot-integration | `automation` | `validated` |
| `hugging-face-gradio` | hugging-face-gradio | `automation` | `validated` |
| `hugging-face-tool-builder` | hugging-face-tool-builder | `automation` | `validated` |
| `hugging-face-trackio` | hugging-face-trackio | `automation` | `validated` |
| `huggingface-gradio` | huggingface-gradio | `automation` | `validated` |
| `huggingface-local-models` | huggingface-local-models | `automation` | `validated` |
| `huggingface-spaces` | huggingface-spaces | `automation` | `validated` |
| `huggingface-tool-builder` | huggingface-tool-builder | `automation` | `validated` |
| `huggingface-trackio` | huggingface-trackio | `automation` | `validated` |
| `huggingface-zerogpu` | huggingface-zerogpu | `automation` | `validated` |
| `humanize-chinese` | humanize-chinese | `automation` | `validated` |
| `hybrid-cloud-architect` | hybrid-cloud-architect | `automation` | `validated` |
| `hybrid-cloud-networking` | hybrid-cloud-networking | `automation` | `validated` |
| `hyperexecute-skill` | hyperexecute-skill | `automation` | `validated` |
| `idea-os` | idea-os | `automation` | `validated` |
| `identity-federation` | identity-federation | `automation` | `validated` |
| `ii-commons` | ii-commons | `automation` | `validated` |
| `import-infrastructure-as-code` | import-infrastructure-as-code | `automation` | `validated` |
| `incident-response-smart-fix` | incident-response-smart-fix | `automation` | `validated` |
| `incident-runbook-templates` | incident-runbook-templates | `automation` | `validated` |
| `incremental-implementation` | incremental-implementation | `automation` | `validated` |
| `indexing-performance-optimization` | qdrant-indexing-performance-optimization | `automation` | `validated` |
| `infinity` | infinity | `automation` | `validated` |
| `instagram` | instagram | `automation` | `validated` |
| `install-atk` | install-atk | `automation` | `validated` |
| `instructree` | instructree | `automation` | `validated` |
| `integrate-context-matic` | integrate-context-matic | `automation` | `validated` |
| `interview-coach` | interview-coach | `automation` | `validated` |
| `interview-style-doc-building` | interview-style-doc-building | `automation` | `validated` |
| `issue-fields-migration` | issue-fields-migration | `automation` | `validated` |
| `issues` | issues | `automation` | `validated` |
| `istio-traffic-management` | istio-traffic-management | `automation` | `validated` |
| `iterate-pr` | iterate-pr | `automation` | `validated` |
| `java` | java | `automation` | `validated` |
| `java-add-graalvm-native-image-support` | java-add-graalvm-native-image-support | `automation` | `validated` |
| `java-docs` | java-docs | `automation` | `validated` |
| `java-helidon` | java-helidon | `automation` | `validated` |
| `java-pro` | java-pro | `automation` | `validated` |
| `java-refactoring-extract-method` | java-refactoring-extract-method | `automation` | `validated` |
| `java-refactoring-remove-parameter` | java-refactoring-remove-parameter | `automation` | `validated` |
| `javascript-mastery` | javascript-mastery | `automation` | `validated` |
| `javascript-pro` | javascript-pro | `automation` | `validated` |
| `javascript-typescript-typescript-scaffold` | javascript-typescript-typescript-scaffold | `automation` | `validated` |
| `javax-to-jakarta-migration` | javax-to-jakarta-migration | `automation` | `validated` |
| `junta-leiloeiros` | junta-leiloeiros | `automation` | `validated` |
| `just-scrape` | just-scrape | `automation` | `validated` |
| `k8s-manifest-generator` | k8s-manifest-generator | `automation` | `validated` |
| `kaizen` | kaizen | `automation` | `validated` |
| `kotlin` | kotlin | `automation` | `validated` |
| `kotlin-mcp-server-generator` | kotlin-mcp-server-generator | `automation` | `validated` |
| `kql` | kql | `automation` | `validated` |
| `kubernetes-architect` | kubernetes-architect | `automation` | `validated` |
| `kubernetes-deployment` | kubernetes-deployment | `automation` | `validated` |
| `langfuse` | langfuse | `automation` | `validated` |
| `laravel-expert` | laravel-expert | `automation` | `validated` |
| `lark-suite` | lark-suite | `automation` | `validated` |
| `lean-build` | lean-build | `automation` | `validated` |
| `legacy-modernizer` | legacy-modernizer | `automation` | `validated` |
| `lightning-factory-explainer` | lightning-factory-explainer | `automation` | `validated` |
| `linear-tickets` | linear-tickets | `automation` | `validated` |
| `linkedin-cli` | linkedin-cli | `automation` | `validated` |
| `linkedin-post-writer` | linkedin-post-writer | `automation` | `validated` |
| `linkerd-patterns` | linkerd-patterns | `automation` | `validated` |
| `lint-and-validate` | lint-and-validate | `automation` | `validated` |
| `linux-shell-scripting` | linux-shell-scripting | `automation` | `validated` |
| `linux-troubleshooting` | linux-troubleshooting | `automation` | `validated` |
| `logic-lens` | logic-lens | `automation` | `validated` |
| `loki-mode` | loki-mode | `automation` | `validated` |
| `longbridge` | longbridge | `automation` | `validated` |
| `longbridge-content` | longbridge-content | `automation` | `validated` |
| `lsp-setup` | lsp-setup | `automation` | `validated` |
| `machine-learning-ops-ml-pipeline` | machine-learning-ops-ml-pipeline | `automation` | `validated` |
| `macos-menubar-tuist-app` | macos-menubar-tuist-app | `automation` | `validated` |
| `macos-reverse` | macos-reverse | `automation` | `validated` |
| `macos-spm-app-packaging` | macos-spm-app-packaging | `automation` | `validated` |
| `mailtrap-sending-emails` | mailtrap-sending-emails | `automation` | `validated` |
| `mailtrap-setting-up-sending-domain` | mailtrap-setting-up-sending-domain | `automation` | `validated` |
| `mailtrap-testing-with-sandbox` | mailtrap-testing-with-sandbox | `automation` | `validated` |
| `make-repo-contribution` | make-repo-contribution | `automation` | `validated` |
| `makepad-deployment` | makepad-deployment | `automation` | `validated` |
| `makepad-dsl` | makepad-dsl | `automation` | `validated` |
| `makepad-event-action` | makepad-event-action | `automation` | `validated` |
| `makepad-font` | makepad-font | `automation` | `validated` |
| `makepad-layout` | makepad-layout | `automation` | `validated` |
| `makepad-platform` | makepad-platform | `automation` | `validated` |
| `makepad-reference` | makepad-reference | `automation` | `validated` |
| `makepad-shaders` | makepad-shaders | `automation` | `validated` |
| `makepad-skills` | makepad-skills | `automation` | `validated` |
| `malware-analysis` | malware-analysis | `automation` | `validated` |
| `manifest` | manifest | `automation` | `validated` |
| `markstream-vue2` | markstream-vue2 | `automation` | `validated` |
| `markstream-vue2-cli` | markstream-vue2-cli | `automation` | `validated` |
| `mason` | mason | `automation` | `validated` |
| `matplotlib` | matplotlib | `automation` | `validated` |
| `max` | max | `automation` | `validated` |
| `maxia` | maxia | `automation` | `validated` |
| `mcp-builder-ms` | mcp-builder-ms | `automation` | `validated` |
| `mentoring-juniors` | mentoring-juniors | `automation` | `validated` |
| `microsoft-azure-webjobs-extensions-authentication-events-dotnet` | microsoft-azure-webjobs-extensions-authentication-events-dotnet | `automation` | `validated` |
| `microsoft-code-reference` | microsoft-code-reference | `automation` | `validated` |
| `microsoft-docs` | microsoft-docs | `automation` | `validated` |
| `microsoft-skill-creator` | microsoft-skill-creator | `automation` | `validated` |
| `migrating-oracle-to-postgres-stored-procedures` | migrating-oracle-to-postgres-stored-procedures | `automation` | `validated` |
| `migration` | migration | `automation` | `validated` |
| `minecraft-bukkit-pro` | minecraft-bukkit-pro | `automation` | `validated` |
| `minecraft-plugin-development` | minecraft-plugin-development | `automation` | `validated` |
| `mise-configurator` | mise-configurator | `automation` | `validated` |
| `ml-pipeline-workflow` | ml-pipeline-workflow | `automation` | `validated` |
| `mlops-engineer` | mlops-engineer | `automation` | `validated` |
| `mobile-reverse` | mobile-reverse | `automation` | `validated` |
| `modellix` | modellix | `automation` | `validated` |
| `modern-javascript-patterns` | modern-javascript-patterns | `automation` | `validated` |
| `monopoly` | monopoly | `automation` | `validated` |
| `monorepo-architect` | monorepo-architect | `automation` | `validated` |
| `monorepo-management` | monorepo-management | `automation` | `validated` |
| `monte-carlo-push-ingestion` | monte-carlo-push-ingestion | `automation` | `validated` |
| `moodle-external-api-development` | moodle-external-api-development | `automation` | `validated` |
| `moyu` | moyu | `automation` | `validated` |

## 4. Invariantes de Execução
1. **Contratos Zod Estritos:** Validação de entradas e saídas antes e após a execução.
2. **Isolamento de Efeitos:** Execução idempotente sem poluição do estado global.
3. **Resiliência e Fallback:** Circuit breaker configurado com teto de 3 retentativas.
