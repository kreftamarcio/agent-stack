---
name: "q1-automation-workflows-2"
description: "Hub de automações de integração via API, conectores de terceiros, webhooks determinísticos e pontes MCP."
category: "Documents, Automation & Office"
score: 90.0
rank: 500
version: "1.0.0"
author: "Q1 Agent Stack & Ecosystem"
---

# q1-automation-workflows-2

## Quando Usar / Triggers de Ativação
Esta habilidade é ativada em pipelines autônomos quando identificada a intenção funcional correspondente.

## Contratos Zod & Circuit Breakers
- maxAttempts: 3
- timeoutMs: 120000
- evidenceRequired: true

## Descrição e Fluxo Operacional
# 🔌 Q1 Integrations, Webhooks & API Automation

## 1. Quando usar (Triggers de Ativação)
- Ative para integração de APIs externas, pontes MCP, webhooks e interoperabilidade de sistemas.
- Total de habilidades especializadas indexadas neste Hub: **310 skills**.
- Execução orientada a contratos Zod, garantindo determinismo, idempotência e ausência de efeitos colaterais.

## 2. Visão Geral e Arquitetura
```mermaid
graph LR
    User([Chamada de Agente]) --> Hub[Q1-AUTOMATION-WORKFLOWS-2]
    Hub --> Router[Roteador Semântico / Intent Matcher]
    Router --> Catalog[Catálogo de 310 Habilidades]
    Catalog --> Executor[Execução Idempotente com Circuit Breaker <= 3]
```

## 3. Catálogo de Habilidades (310 Skills Auditadas e Validadas)

| ID da Skill | Nome Canônico | Domínio | Status |
| :--- | :--- | :---: | :---: |
| `azure-cosmos-db-py` | azure-cosmos-db-py | `automation` | `validated` |
| `azure-cosmos-java` | azure-cosmos-java | `automation` | `validated` |
| `azure-cosmos-py` | azure-cosmos-py | `automation` | `validated` |
| `azure-cosmos-rust` | azure-cosmos-rust | `automation` | `validated` |
| `azure-cosmos-ts` | azure-cosmos-ts | `automation` | `validated` |
| `azure-cost` | azure-cost | `automation` | `validated` |
| `azure-data-tables-java` | azure-data-tables-java | `automation` | `validated` |
| `azure-data-tables-py` | azure-data-tables-py | `automation` | `validated` |
| `azure-deployment-preflight` | azure-deployment-preflight | `automation` | `validated` |
| `azure-developer-cli` | azure-developer-cli | `automation` | `validated` |
| `azure-devops-cli` | azure-devops-cli | `automation` | `validated` |
| `azure-eventgrid-dotnet` | azure-eventgrid-dotnet | `automation` | `validated` |
| `azure-eventgrid-java` | azure-eventgrid-java | `automation` | `validated` |
| `azure-eventgrid-py` | azure-eventgrid-py | `automation` | `validated` |
| `azure-eventhub-dotnet` | azure-eventhub-dotnet | `automation` | `validated` |
| `azure-eventhub-java` | azure-eventhub-java | `automation` | `validated` |
| `azure-eventhub-py` | azure-eventhub-py | `automation` | `validated` |
| `azure-eventhub-rust` | azure-eventhub-rust | `automation` | `validated` |
| `azure-eventhub-ts` | azure-eventhub-ts | `automation` | `validated` |
| `azure-functions` | azure-functions | `automation` | `validated` |
| `azure-identity-dotnet` | azure-identity-dotnet | `automation` | `validated` |
| `azure-identity-java` | azure-identity-java | `automation` | `validated` |
| `azure-identity-py` | azure-identity-py | `automation` | `validated` |
| `azure-identity-rust` | azure-identity-rust | `automation` | `validated` |
| `azure-identity-ts` | azure-identity-ts | `automation` | `validated` |
| `azure-keyvault-certificates-rust` | azure-keyvault-certificates-rust | `automation` | `validated` |
| `azure-keyvault-keys-rust` | azure-keyvault-keys-rust | `automation` | `validated` |
| `azure-keyvault-keys-ts` | azure-keyvault-keys-ts | `automation` | `validated` |
| `azure-keyvault-py` | azure-keyvault-py | `automation` | `validated` |
| `azure-keyvault-secrets-rust` | azure-keyvault-secrets-rust | `automation` | `validated` |
| `azure-kubernetes-app-deploy` | azure-kubernetes-app-deploy | `automation` | `validated` |
| `azure-kubernetes-automatic-readiness` | azure-kubernetes-automatic-readiness | `automation` | `validated` |
| `azure-kusto-graph` | azure-kusto-graph | `automation` | `validated` |
| `azure-kusto-irql` | azure-kusto-irql | `automation` | `validated` |
| `azure-kusto-irql-graph` | azure-kusto-irql-graph | `automation` | `validated` |
| `azure-maps-search-dotnet` | azure-maps-search-dotnet | `automation` | `validated` |
| `azure-messaging` | azure-messaging | `automation` | `validated` |
| `azure-messaging-webpubsub-java` | azure-messaging-webpubsub-java | `automation` | `validated` |
| `azure-messaging-webpubsubservice-py` | azure-messaging-webpubsubservice-py | `automation` | `validated` |
| `azure-mgmt-apicenter-dotnet` | azure-mgmt-apicenter-dotnet | `automation` | `validated` |
| `azure-mgmt-apicenter-py` | azure-mgmt-apicenter-py | `automation` | `validated` |
| `azure-mgmt-apimanagement-dotnet` | azure-mgmt-apimanagement-dotnet | `automation` | `validated` |
| `azure-mgmt-apimanagement-py` | azure-mgmt-apimanagement-py | `automation` | `validated` |
| `azure-mgmt-applicationinsights-dotnet` | azure-mgmt-applicationinsights-dotnet | `automation` | `validated` |
| `azure-mgmt-botservice-dotnet` | azure-mgmt-botservice-dotnet | `automation` | `validated` |
| `azure-mgmt-botservice-py` | azure-mgmt-botservice-py | `automation` | `validated` |
| `azure-mgmt-fabric-dotnet` | azure-mgmt-fabric-dotnet | `automation` | `validated` |
| `azure-mgmt-fabric-py` | azure-mgmt-fabric-py | `automation` | `validated` |
| `azure-mgmt-mongodbatlas-dotnet` | azure-mgmt-mongodbatlas-dotnet | `automation` | `validated` |
| `azure-mgmt-weightsandbiases-dotnet` | azure-mgmt-weightsandbiases-dotnet | `automation` | `validated` |
| `azure-monitor-ingestion-java` | azure-monitor-ingestion-java | `automation` | `validated` |
| `azure-monitor-ingestion-py` | azure-monitor-ingestion-py | `automation` | `validated` |
| `azure-monitor-opentelemetry-exporter-java` | azure-monitor-opentelemetry-exporter-java | `automation` | `validated` |
| `azure-monitor-opentelemetry-exporter-py` | azure-monitor-opentelemetry-exporter-py | `automation` | `validated` |
| `azure-monitor-opentelemetry-py` | azure-monitor-opentelemetry-py | `automation` | `validated` |
| `azure-monitor-opentelemetry-ts` | azure-monitor-opentelemetry-ts | `automation` | `validated` |
| `azure-monitor-query-java` | azure-monitor-query-java | `automation` | `validated` |
| `azure-monitor-query-py` | azure-monitor-query-py | `automation` | `validated` |
| `azure-postgres-ts` | azure-postgres-ts | `automation` | `validated` |
| `azure-pricing` | azure-pricing | `automation` | `validated` |
| `azure-resource-health-diagnose` | azure-resource-health-diagnose | `automation` | `validated` |
| `azure-resource-manager-cosmosdb-dotnet` | azure-resource-manager-cosmosdb-dotnet | `automation` | `validated` |
| `azure-resource-manager-durabletask-dotnet` | azure-resource-manager-durabletask-dotnet | `automation` | `validated` |
| `azure-resource-manager-mysql-dotnet` | azure-resource-manager-mysql-dotnet | `automation` | `validated` |
| `azure-resource-manager-postgresql-dotnet` | azure-resource-manager-postgresql-dotnet | `automation` | `validated` |
| `azure-resource-manager-redis-dotnet` | azure-resource-manager-redis-dotnet | `automation` | `validated` |
| `azure-resource-manager-sql-dotnet` | azure-resource-manager-sql-dotnet | `automation` | `validated` |
| `azure-role-selector` | azure-role-selector | `automation` | `validated` |
| `azure-search-documents-dotnet` | azure-search-documents-dotnet | `automation` | `validated` |
| `azure-search-documents-py` | azure-search-documents-py | `automation` | `validated` |
| `azure-search-documents-ts` | azure-search-documents-ts | `automation` | `validated` |
| `azure-security-keyvault-keys-dotnet` | azure-security-keyvault-keys-dotnet | `automation` | `validated` |
| `azure-security-keyvault-keys-java` | azure-security-keyvault-keys-java | `automation` | `validated` |
| `azure-servicebus-dotnet` | azure-servicebus-dotnet | `automation` | `validated` |
| `azure-servicebus-py` | azure-servicebus-py | `automation` | `validated` |
| `azure-servicebus-rust` | azure-servicebus-rust | `automation` | `validated` |
| `azure-servicebus-ts` | azure-servicebus-ts | `automation` | `validated` |
| `azure-smart-city-iot-solution-builder` | azure-smart-city-iot-solution-builder | `automation` | `validated` |
| `azure-speech-to-text-rest-py` | azure-speech-to-text-rest-py | `automation` | `validated` |
| `azure-static-web-apps` | azure-static-web-apps | `automation` | `validated` |
| `azure-storage-blob-java` | azure-storage-blob-java | `automation` | `validated` |
| `azure-storage-blob-py` | azure-storage-blob-py | `automation` | `validated` |
| `azure-storage-blob-rust` | azure-storage-blob-rust | `automation` | `validated` |
| `azure-storage-blob-ts` | azure-storage-blob-ts | `automation` | `validated` |
| `azure-storage-file-datalake-py` | azure-storage-file-datalake-py | `automation` | `validated` |
| `azure-storage-file-share-py` | azure-storage-file-share-py | `automation` | `validated` |
| `azure-storage-file-share-ts` | azure-storage-file-share-ts | `automation` | `validated` |
| `azure-storage-queue-py` | azure-storage-queue-py | `automation` | `validated` |
| `azure-storage-queue-rust` | azure-storage-queue-rust | `automation` | `validated` |
| `azure-storage-queue-ts` | azure-storage-queue-ts | `automation` | `validated` |
| `azure-web-pubsub-ts` | azure-web-pubsub-ts | `automation` | `validated` |
| `azure-well-architected-review` | azure-well-architected-review | `automation` | `validated` |
| `backend-architect` | backend-architect | `automation` | `validated` |
| `backend-development-feature-development` | backend-development-feature-development | `automation` | `validated` |
| `backtesting-frameworks` | backtesting-frameworks | `automation` | `validated` |
| `base` | base | `automation` | `validated` |
| `bash` | bash | `automation` | `validated` |
| `bash-defensive-patterns` | bash-defensive-patterns | `automation` | `validated` |
| `bash-linux` | bash-linux | `automation` | `validated` |
| `bash-pro` | bash-pro | `automation` | `validated` |
| `bash-scripting` | bash-scripting | `automation` | `validated` |
| `batch-files` | batch-files | `automation` | `validated` |
| `bazel-build-optimization` | bazel-build-optimization | `automation` | `validated` |
| `before-you-build` | before-you-build | `automation` | `validated` |
| `behavioral-modes` | behavioral-modes | `automation` | `validated` |
| `bevy-ecs-expert` | bevy-ecs-expert | `automation` | `validated` |
| `biopython` | biopython | `automation` | `validated` |
| `bitbucket-automation` | bitbucket-automation | `automation` | `validated` |
| `blockchain-developer` | blockchain-developer | `automation` | `validated` |
| `blueprint` | blueprint | `automation` | `validated` |
| `boost-asio-pro` | boost-asio-pro | `automation` | `validated` |
| `brag-sheet` | brag-sheet | `automation` | `validated` |
| `breakdown-epic-arch` | breakdown-epic-arch | `automation` | `validated` |
| `brooks-debt` | brooks-debt | `automation` | `validated` |
| `brooks-lint` | brooks-lint | `automation` | `validated` |
| `brooks-review` | brooks-review | `automation` | `validated` |
| `browser-act` | browser-act | `automation` | `validated` |
| `bug-hunter` | bug-hunter | `automation` | `validated` |
| `build` | build | `automation` | `validated` |
| `bumblebee` | bumblebee | `automation` | `validated` |
| `bun-development` | bun-development | `automation` | `validated` |
| `burpsuite-project-parser` | burpsuite-project-parser | `automation` | `validated` |
| `busybox-on-windows` | busybox-on-windows | `automation` | `validated` |
| `c4-code` | c4-code | `automation` | `validated` |
| `c4-container` | c4-container | `automation` | `validated` |
| `capacity` | capacity | `automation` | `validated` |
| `caveman-evidence-review` | caveman-evidence-review | `automation` | `validated` |
| `cc-skill-project-guidelines-example` | cc-skill-project-guidelines-example | `automation` | `validated` |
| `cc-skill-strategic-compact` | cc-skill-strategic-compact | `automation` | `validated` |
| `cdk-patterns` | cdk-patterns | `automation` | `validated` |
| `changelog-automation` | changelog-automation | `automation` | `validated` |
| `changelog-updates` | changelog-updates | `automation` | `validated` |
| `chat-widget` | chat-widget | `automation` | `validated` |
| `ci-cd-and-automation` | ci-cd-and-automation | `automation` | `validated` |
| `cicd-automation-workflow-automate` | cicd-automation-workflow-automate | `automation` | `validated` |
| `circleci-automation` | circleci-automation | `automation` | `validated` |
| `cirq` | cirq | `automation` | `validated` |
| `citation-management` | citation-management | `automation` | `validated` |
| `claimable-postgres` | claimable-postgres | `automation` | `validated` |
| `cli-mastery` | cli-mastery | `automation` | `validated` |
| `cline-delegate` | cline-delegate | `automation` | `validated` |
| `cloud-architect` | cloud-architect | `automation` | `validated` |
| `cloud-devops` | cloud-devops | `automation` | `validated` |
| `cloud-k8s` | cloud-k8s | `automation` | `validated` |
| `cloud-penetration-testing` | cloud-penetration-testing | `automation` | `validated` |
| `cloudflare-one` | cloudflare-one | `automation` | `validated` |
| `cloudflare-one-migrations` | cloudflare-one-migrations | `automation` | `validated` |
| `cloudflare-workers-expert` | cloudflare-workers-expert | `automation` | `validated` |
| `cloudformation-best-practices` | cloudformation-best-practices | `automation` | `validated` |
| `cmux` | cmux | `automation` | `validated` |
| `code-documentation-code-explain` | code-documentation-code-explain | `automation` | `validated` |
| `code-documentation-doc-generate` | code-documentation-doc-generate | `automation` | `validated` |
| `code-exemplars-blueprint-generator` | code-exemplars-blueprint-generator | `automation` | `validated` |
| `code-polish` | code-polish | `automation` | `validated` |
| `code-refactoring-refactor-clean` | code-refactoring-refactor-clean | `automation` | `validated` |
| `code-review-ai-ai-review` | code-review-ai-ai-review | `automation` | `validated` |
| `code-review-and-quality` | code-review-and-quality | `automation` | `validated` |
| `code-review-excellence` | code-review-excellence | `automation` | `validated` |
| `code-simplification` | code-simplification | `automation` | `validated` |
| `code-simplifier` | code-simplifier | `automation` | `validated` |
| `codebase-cleanup-refactor-clean` | codebase-cleanup-refactor-clean | `automation` | `validated` |
| `codeql` | codeql | `automation` | `validated` |
| `codex-review` | codex-review | `automation` | `validated` |
| `cohesivity` | cohesivity | `automation` | `validated` |
| `comfyui-gateway` | comfyui-gateway | `automation` | `validated` |
| `comment-code-generate-a-tutorial` | comment-code-generate-a-tutorial | `automation` | `validated` |
| `commit` | commit | `automation` | `validated` |
| `commit-message-storyteller` | commit-message-storyteller | `automation` | `validated` |
| `community-building` | community-building | `automation` | `validated` |
| `competitor-analysis` | competitor-analysis | `automation` | `validated` |
| `comprehensive-review-pr-enhance` | comprehensive-review-pr-enhance | `automation` | `validated` |
| `computer-vision-expert` | computer-vision-expert | `automation` | `validated` |
| `conductor-new-track` | conductor-new-track | `automation` | `validated` |
| `conductor-revert` | conductor-revert | `automation` | `validated` |
| `conductor-setup` | conductor-setup | `automation` | `validated` |
| `constant-time-analysis` | constant-time-analysis | `automation` | `validated` |
| `containerize-aspnet-framework` | containerize-aspnet-framework | `automation` | `validated` |
| `containerize-aspnetcore` | containerize-aspnetcore | `automation` | `validated` |
| `context7-auto-research` | context7-auto-research | `automation` | `validated` |
| `conventional-branch` | conventional-branch | `automation` | `validated` |
| `conventional-commit` | conventional-commit | `automation` | `validated` |
| `convex-add` | convex-add | `automation` | `validated` |
| `convex-advisor` | convex-advisor | `automation` | `validated` |
| `convex-backup` | convex-backup | `automation` | `validated` |
| `convex-cost` | convex-cost | `automation` | `validated` |
| `convex-create-component` | convex-create-component | `automation` | `validated` |
| `convex-crons` | convex-crons | `automation` | `validated` |
| `convex-deploy-guard` | convex-deploy-guard | `automation` | `validated` |
| `convex-domains` | convex-domains | `automation` | `validated` |
| `convex-expert` | convex-expert | `automation` | `validated` |
| `convex-insights` | convex-insights | `automation` | `validated` |
| `convex-migrate` | convex-migrate | `automation` | `validated` |
| `convex-migrate-rehearse` | convex-migrate-rehearse | `automation` | `validated` |
| `convex-monitor` | convex-monitor | `automation` | `validated` |
| `convex-quickstart` | convex-quickstart | `automation` | `validated` |
| `convex-self-heal` | convex-self-heal | `automation` | `validated` |
| `convex-sentinel` | convex-sentinel | `automation` | `validated` |
| `copilot-cli-quickstart` | copilot-cli-quickstart | `automation` | `validated` |
| `copilot-delegate` | copilot-delegate | `automation` | `validated` |
| `copilot-sdk` | copilot-sdk | `automation` | `validated` |
| `copilot-spaces` | copilot-spaces | `automation` | `validated` |
| `copilot-usage-metrics` | copilot-usage-metrics | `automation` | `validated` |
| `cost-optimization` | cost-optimization | `automation` | `validated` |
| `cowork-to-code-bridge` | cowork-to-code-bridge | `automation` | `validated` |
| `cqrs-implementation` | cqrs-implementation | `automation` | `validated` |
| `create-agentsmd` | create-agentsmd | `automation` | `validated` |
| `create-branch` | create-branch | `automation` | `validated` |
| `create-canvas-extension` | create-canvas-extension | `automation` | `validated` |
| `create-github-action-workflow-specification` | create-github-action-workflow-specification | `automation` | `validated` |
| `create-github-issue-feature-from-specification` | create-github-issue-feature-from-specification | `automation` | `validated` |
| `create-github-issues-feature-from-implementation-plan` | create-github-issues-feature-from-implementation-plan | `automation` | `validated` |
| `create-github-issues-for-unmet-specification-requirements` | create-github-issues-for-unmet-specification-requirements | `automation` | `validated` |
| `create-implementation-plan` | create-implementation-plan | `automation` | `validated` |
| `create-pr` | create-pr | `automation` | `validated` |
| `create-readme` | create-readme | `automation` | `validated` |
| `create-spring-boot-java-project` | create-spring-boot-java-project | `automation` | `validated` |
| `create-spring-boot-kotlin-project` | create-spring-boot-kotlin-project | `automation` | `validated` |
| `create-technical-spike` | create-technical-spike | `automation` | `validated` |
| `create-tldr-page` | create-tldr-page | `automation` | `validated` |
| `cron-doctor` | cron-doctor | `automation` | `validated` |
| `csharp-docs` | csharp-docs | `automation` | `validated` |
| `cucumber-skill` | cucumber-skill | `automation` | `validated` |
| `dart` | dart | `automation` | `validated` |
| `data-breach-blast-radius` | data-breach-blast-radius | `automation` | `validated` |
| `data-engineer` | data-engineer | `automation` | `validated` |
| `data-engineering-data-pipeline` | data-engineering-data-pipeline | `automation` | `validated` |
| `data-quality-frameworks` | data-quality-frameworks | `automation` | `validated` |
| `data-structure-protocol` | data-structure-protocol | `automation` | `validated` |
| `database-admin` | database-admin | `automation` | `validated` |
| `database-cloud-optimization-cost-optimize` | database-cloud-optimization-cost-optimize | `automation` | `validated` |
| `database-migration` | database-migration | `automation` | `validated` |
| `database-migrations-migration-observability` | database-migrations-migration-observability | `automation` | `validated` |
| `dataverse-python-advanced-patterns` | dataverse-python-advanced-patterns | `automation` | `validated` |
| `dataverse-python-production-code` | dataverse-python-production-code | `automation` | `validated` |
| `dataverse-python-quickstart` | dataverse-python-quickstart | `automation` | `validated` |
| `dataverse-python-usecase-builder` | dataverse-python-usecase-builder | `automation` | `validated` |
| `dbos-golang` | dbos-golang | `automation` | `validated` |
| `dbos-python` | dbos-python | `automation` | `validated` |
| `dbos-typescript` | dbos-typescript | `automation` | `validated` |
| `ddd-tactical-patterns` | ddd-tactical-patterns | `automation` | `validated` |
| `debate-review` | debate-review | `automation` | `validated` |
| `debug-buttercup` | debug-buttercup | `automation` | `validated` |
| `debugger` | debugger | `automation` | `validated` |
| `debugging-code` | debugging-code | `automation` | `validated` |
| `debugging-strategies` | debugging-strategies | `automation` | `validated` |
| `debugging-toolkit` | debugging-toolkit | `automation` | `validated` |
| `debugging-toolkit-smart-debug` | debugging-toolkit-smart-debug | `automation` | `validated` |
| `debugview` | debugview | `automation` | `validated` |
| `decision-navigator` | decision-navigator | `automation` | `validated` |
| `deep-research` | deep-research | `automation` | `validated` |
| `delegate-setup` | delegate-setup | `automation` | `validated` |
| `dep` | dep | `automation` | `validated` |
| `dependabot` | dependabot | `automation` | `validated` |
| `deploy-model` | deploy-model | `automation` | `validated` |
| `deploy-to-vercel` | deploy-to-vercel | `automation` | `validated` |
| `deployment-engineer` | deployment-engineer | `automation` | `validated` |
| `deployment-pipeline-design` | deployment-pipeline-design | `automation` | `validated` |
| `deployment-procedures` | deployment-procedures | `automation` | `validated` |
| `deprecation-and-migration` | deprecation-and-migration | `automation` | `validated` |
| `derive-client` | derive-client | `automation` | `validated` |
| `devcontainer-setup` | devcontainer-setup | `automation` | `validated` |
| `developer-advocacy` | developer-advocacy | `automation` | `validated` |
| `developer-audience-context` | developer-audience-context | `automation` | `validated` |
| `developer-listening` | developer-listening | `automation` | `validated` |
| `developer-sandbox` | developer-sandbox | `automation` | `validated` |
| `developer-signup-flow` | developer-signup-flow | `automation` | `validated` |
| `development` | development | `automation` | `validated` |
| `devops-deploy` | devops-deploy | `automation` | `validated` |
| `devops-rollout-plan` | devops-rollout-plan | `automation` | `validated` |
| `devops-troubleshooter` | devops-troubleshooter | `automation` | `validated` |
| `devrel-content` | devrel-content | `automation` | `validated` |
| `diagnose-android-overheating` | diagnose-android-overheating | `automation` | `validated` |
| `diary` | diary | `automation` | `validated` |
| `differential-review` | differential-review | `automation` | `validated` |
| `discord-bot-architect` | discord-bot-architect | `automation` | `validated` |
| `distributed-debugging-debug-trace` | distributed-debugging-debug-trace | `automation` | `validated` |
| `distributed-tracing` | distributed-tracing | `automation` | `validated` |
| `django-perf-review` | django-perf-review | `automation` | `validated` |
| `django-pro` | django-pro | `automation` | `validated` |
| `doc-and-modernize` | doc-and-modernize | `automation` | `validated` |
| `docker-expert` | docker-expert | `automation` | `validated` |
| `docs-as-marketing` | docs-as-marketing | `automation` | `validated` |
| `docs-guard` | docs-guard | `automation` | `validated` |
| `docs-sync-audit` | docs-sync-audit | `automation` | `validated` |
| `documentation` | documentation | `automation` | `validated` |
| `documentation-and-adrs` | documentation-and-adrs | `automation` | `validated` |
| `documentation-generation-doc-generate` | documentation-generation-doc-generate | `automation` | `validated` |
| `documentation-templates` | documentation-templates | `automation` | `validated` |
| `dos-verify-done-claims` | dos-verify-done-claims | `automation` | `validated` |
| `dotnet-architect` | dotnet-architect | `automation` | `validated` |
| `dotnet-backend` | dotnet-backend | `automation` | `validated` |
| `dotnet-reverse` | dotnet-reverse | `automation` | `validated` |
| `dotnet-timezone` | dotnet-timezone | `automation` | `validated` |
| `dotnet-upgrade` | dotnet-upgrade | `automation` | `validated` |
| `drawio` | drawio | `automation` | `validated` |
| `drizzle-migration-conflict` | drizzle-migration-conflict | `automation` | `validated` |
| `drizzle-orm-expert` | drizzle-orm-expert | `automation` | `validated` |
| `dsl-vm-reverse` | dsl-vm-reverse | `automation` | `validated` |
| `dwarf-expert` | dwarf-expert | `automation` | `validated` |
| `dx-optimizer` | dx-optimizer | `automation` | `validated` |
| `eas-app-stores` | eas-app-stores | `automation` | `validated` |
| `eas-hosting` | eas-hosting | `automation` | `validated` |
| `eas-observe` | eas-observe | `automation` | `validated` |
| `eas-simulator` | eas-simulator | `automation` | `validated` |
| `eas-update` | eas-update | `automation` | `validated` |
| `eas-update-insights` | eas-update-insights | `automation` | `validated` |
| `eas-workflows` | eas-workflows | `automation` | `validated` |
| `edr-bypass-re` | edr-bypass-re | `automation` | `validated` |
| `efcore-d2-db-diagram` | efcore-d2-db-diagram | `automation` | `validated` |
| `efficient-web-research` | efficient-web-research | `automation` | `validated` |

## 4. Invariantes de Execução
1. **Contratos Zod Estritos:** Validação de entradas e saídas antes e após a execução.
2. **Isolamento de Efeitos:** Execução idempotente sem poluição do estado global.
3. **Resiliência e Fallback:** Circuit breaker configurado com teto de 3 retentativas.
