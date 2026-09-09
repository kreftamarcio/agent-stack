---
name: "q1-automation-devops-infra"
description: "Hub de automações para pipelines de CI/CD, scripts bash/powershell, deploy em nuvem e automação operacional."
category: "Documents, Automation & Office"
score: 90.0
rank: 500
version: "1.0.0"
author: "Q1 Agent Stack & Ecosystem"
---

# q1-automation-devops-infra

## Quando Usar / Triggers de Ativação
Esta habilidade é ativada em pipelines autônomos quando identificada a intenção funcional correspondente.

## Contratos Zod & Circuit Breakers
- maxAttempts: 3
- timeoutMs: 120000
- evidenceRequired: true

## Descrição e Fluxo Operacional
# 🚀 Q1 DevOps, Deployment & Scripting Hub

## 1. Quando usar (Triggers de Ativação)
- Ative para automações de infraestrutura, scripts de deploy, utilitários CLI e tarefas operacionais.
- Total de habilidades especializadas indexadas neste Hub: **294 skills**.
- Execução orientada a contratos Zod, garantindo determinismo, idempotência e ausência de efeitos colaterais.

## 2. Visão Geral e Arquitetura
```mermaid
graph LR
    User([Chamada de Agente]) --> Hub[Q1-AUTOMATION-DEVOPS-INFRA]
    Hub --> Router[Roteador Semântico / Intent Matcher]
    Router --> Catalog[Catálogo de 294 Habilidades]
    Catalog --> Executor[Execução Idempotente com Circuit Breaker <= 3]
```

## 3. Catálogo de Habilidades (294 Skills Auditadas e Validadas)

| ID da Skill | Nome Canônico | Domínio | Status |
| :--- | :--- | :---: | :---: |
| `msgraph-sdk` | msgraph-sdk | `automation` | `validated` |
| `msstore-cli` | msstore-cli | `automation` | `validated` |
| `muapi-media` | muapi-media | `automation` | `validated` |
| `multi-cloud-architecture` | multi-cloud-architecture | `automation` | `validated` |
| `multi-stage-dockerfile` | multi-stage-dockerfile | `automation` | `validated` |
| `mvvm-toolkit-di` | mvvm-toolkit-di | `automation` | `validated` |
| `n8n-code-python` | n8n-code-python | `automation` | `validated` |
| `n8n-error-handling` | n8n-error-handling | `automation` | `validated` |
| `n8n-workflow-patterns` | n8n-workflow-patterns | `automation` | `validated` |
| `namecheap` | namecheap | `automation` | `validated` |
| `napkin` | napkin | `automation` | `validated` |
| `native-data-fetching` | native-data-fetching | `automation` | `validated` |
| `neon-functions` | neon-functions | `automation` | `validated` |
| `neon-object-storage` | neon-object-storage | `automation` | `validated` |
| `neon-postgres-branches` | neon-postgres-branches | `automation` | `validated` |
| `network-101` | network-101 | `automation` | `validated` |
| `network-engineer` | network-engineer | `automation` | `validated` |
| `networkx` | networkx | `automation` | `validated` |
| `newman-cicd-integration` | newman-cicd-integration | `automation` | `validated` |
| `nextjs-on-cloudflare` | nextjs-on-cloudflare | `automation` | `validated` |
| `nodejs-backend-patterns` | nodejs-backend-patterns | `automation` | `validated` |
| `nodejs-best-practices` | nodejs-best-practices | `automation` | `validated` |
| `noob-mode` | noob-mode | `automation` | `validated` |
| `notion-template-business` | notion-template-business | `automation` | `validated` |
| `nuget-manager` | nuget-manager | `automation` | `validated` |
| `nx-workspace-patterns` | nx-workspace-patterns | `automation` | `validated` |
| `observability-and-instrumentation` | observability-and-instrumentation | `automation` | `validated` |
| `observability-engineer` | observability-engineer | `automation` | `validated` |
| `obsidian-cli` | obsidian-cli | `automation` | `validated` |
| `odoo-backup-strategy` | odoo-backup-strategy | `automation` | `validated` |
| `odoo-docker-deployment` | odoo-docker-deployment | `automation` | `validated` |
| `odoo-edi-connector` | odoo-edi-connector | `automation` | `validated` |
| `odoo-migration-helper` | odoo-migration-helper | `automation` | `validated` |
| `odoo-orm-expert` | odoo-orm-expert | `automation` | `validated` |
| `odoo-performance-tuner` | odoo-performance-tuner | `automation` | `validated` |
| `odoo-rpc-api` | odoo-rpc-api | `automation` | `validated` |
| `odoo-upgrade-advisor` | odoo-upgrade-advisor | `automation` | `validated` |
| `odoo-woocommerce-bridge` | odoo-woocommerce-bridge | `automation` | `validated` |
| `odoo-xml-views-builder` | odoo-xml-views-builder | `automation` | `validated` |
| `omp-delegate` | omp-delegate | `automation` | `validated` |
| `on-call-handoff-patterns` | on-call-handoff-patterns | `automation` | `validated` |
| `onboard-context-matic` | onboard-context-matic | `automation` | `validated` |
| `openapi-spec-generation` | openapi-spec-generation | `automation` | `validated` |
| `openapi-spec-generator` | openapi-spec-generator | `automation` | `validated` |
| `openclaw-github-repo-commander` | openclaw-github-repo-commander | `automation` | `validated` |
| `optimize-simplicite-logs` | optimize-simplicite-logs | `automation` | `validated` |
| `options-flow-analyzer` | options-flow-analyzer | `automation` | `validated` |
| `orca-emulator` | orca-emulator | `automation` | `validated` |
| `orca-emulator-android` | orca-emulator-android | `automation` | `validated` |
| `orca-linear` | orca-linear | `automation` | `validated` |
| `orca-per-workspace-env` | orca-per-workspace-env | `automation` | `validated` |
| `os-scripting` | os-scripting | `automation` | `validated` |
| `oss-hunter` | oss-hunter | `automation` | `validated` |
| `outreachagent` | outreachagent | `automation` | `validated` |
| `papers-skill` | papers-skill | `automation` | `validated` |
| `patterns` | patterns | `automation` | `validated` |
| `paypal-integration` | paypal-integration | `automation` | `validated` |
| `performance-testing-review-ai-review` | performance-testing-review-ai-review | `automation` | `validated` |
| `permission-manager` | permission-manager | `automation` | `validated` |
| `persona-content-creator` | persona-content-creator | `automation` | `validated` |
| `personal-tool-builder` | personal-tool-builder | `automation` | `validated` |
| `phase-gated-debugging` | phase-gated-debugging | `automation` | `validated` |
| `phoenix-cli` | phoenix-cli | `automation` | `validated` |
| `phoenix-evals` | phoenix-evals | `automation` | `validated` |
| `phoenix-tracing` | phoenix-tracing | `automation` | `validated` |
| `pi-web-search` | pi-web-search | `automation` | `validated` |
| `pipedrive-automation` | pipedrive-automation | `automation` | `validated` |
| `plan-writing` | plan-writing | `automation` | `validated` |
| `planning-and-task-breakdown` | planning-and-task-breakdown | `automation` | `validated` |
| `polars` | polars | `automation` | `validated` |
| `posix-shell-pro` | posix-shell-pro | `automation` | `validated` |
| `postgres-readonly-queries` | postgres-readonly-queries | `automation` | `validated` |
| `postgresql-cli` | postgresql-cli | `automation` | `validated` |
| `postman-collection-generator` | postman-collection-generator | `automation` | `validated` |
| `postman-openapi-converter` | postman-openapi-converter | `automation` | `validated` |
| `postmortem-writing` | postmortem-writing | `automation` | `validated` |
| `power-apps-code-app-scaffold` | power-apps-code-app-scaffold | `automation` | `validated` |
| `power-user-cultivation` | power-user-cultivation | `automation` | `validated` |
| `pr-dashboard` | pr-dashboard | `automation` | `validated` |
| `pr-merge-champion` | pr-merge-champion | `automation` | `validated` |
| `pr-screenshots` | pr-screenshots | `automation` | `validated` |
| `pr-writer` | pr-writer | `automation` | `validated` |
| `pre-release-review` | pre-release-review | `automation` | `validated` |
| `pre-ship-gate` | pre-ship-gate | `automation` | `validated` |
| `preset` | preset | `automation` | `validated` |
| `prisma-cli` | prisma-cli | `automation` | `validated` |
| `prisma-client-api` | prisma-client-api | `automation` | `validated` |
| `prisma-compute` | prisma-compute | `automation` | `validated` |
| `prisma-expert` | prisma-expert | `automation` | `validated` |
| `prisma-mongodb-upgrade` | prisma-mongodb-upgrade | `automation` | `validated` |
| `prisma-postgres` | prisma-postgres | `automation` | `validated` |
| `prisma-postgres-setup` | prisma-postgres-setup | `automation` | `validated` |
| `privilege-escalation-methods` | privilege-escalation-methods | `automation` | `validated` |
| `product-manager-toolkit` | product-manager-toolkit | `automation` | `validated` |
| `project-workflow-analysis-blueprint-generator` | project-workflow-analysis-blueprint-generator | `automation` | `validated` |
| `projection-patterns` | projection-patterns | `automation` | `validated` |
| `prometheus-configuration` | prometheus-configuration | `automation` | `validated` |
| `protected-vercel-deployments` | protected-vercel-deployments | `automation` | `validated` |
| `pubmed-database` | pubmed-database | `automation` | `validated` |
| `puppeteer-skill` | puppeteer-skill | `automation` | `validated` |
| `push-skill-to-github` | push-skill-to-github | `automation` | `validated` |
| `pwn-chain` | pwn-chain | `automation` | `validated` |
| `pydantic-models-py` | pydantic-models-py | `automation` | `validated` |
| `python` | python | `automation` | `validated` |
| `python-azure-iot-edge-modules` | python-azure-iot-edge-modules | `automation` | `validated` |
| `python-development` | python-development | `automation` | `validated` |
| `python-development-python-scaffold` | python-development-python-scaffold | `automation` | `validated` |
| `python-fastapi-development` | python-fastapi-development | `automation` | `validated` |
| `python-packaging` | python-packaging | `automation` | `validated` |
| `python-patterns` | python-patterns | `automation` | `validated` |
| `python-performance-optimization` | python-performance-optimization | `automation` | `validated` |
| `python-pro` | python-pro | `automation` | `validated` |
| `qdrant-clients-sdk` | qdrant-clients-sdk | `automation` | `validated` |
| `qdrant-deployment-options` | qdrant-deployment-options | `automation` | `validated` |
| `qdrant-monitoring` | qdrant-monitoring | `automation` | `validated` |
| `qdrant-version-upgrade` | qdrant-version-upgrade | `automation` | `validated` |
| `qiskit` | qiskit | `automation` | `validated` |
| `rclone-cli` | rclone-cli | `automation` | `validated` |
| `re-create` | re-create | `automation` | `validated` |
| `readme-blueprint-generator` | readme-blueprint-generator | `automation` | `validated` |
| `receiving-code-review` | receiving-code-review | `automation` | `validated` |
| `recsys-pipeline-architect` | recsys-pipeline-architect | `automation` | `validated` |
| `red-team-tools` | red-team-tools | `automation` | `validated` |
| `redis-cli` | redis-cli | `automation` | `validated` |
| `reference-builder` | reference-builder | `automation` | `validated` |
| `remote-gpu-trainer` | remote-gpu-trainer | `automation` | `validated` |
| `render-automation` | render-automation | `automation` | `validated` |
| `repo-maintainer` | repo-maintainer | `automation` | `validated` |
| `repo-standardizer` | repo-standardizer | `automation` | `validated` |
| `repo-story-time` | repo-story-time | `automation` | `validated` |
| `requesting-code-review` | requesting-code-review | `automation` | `validated` |
| `reverse-engineer` | reverse-engineer | `automation` | `validated` |
| `reverse-engineering` | reverse-engineering | `automation` | `validated` |
| `review-and-refactor` | review-and-refactor | `automation` | `validated` |
| `rhino3d-scripts` | rhino3d-scripts | `automation` | `validated` |
| `risk-metrics-calculation` | risk-metrics-calculation | `automation` | `validated` |
| `robius-matrix-integration` | robius-matrix-integration | `automation` | `validated` |
| `robius-state-management` | robius-state-management | `automation` | `validated` |
| `ruff-recursive-fix` | ruff-recursive-fix | `automation` | `validated` |
| `runapi-cli` | runapi-cli | `automation` | `validated` |
| `runaway-guard` | runaway-guard | `automation` | `validated` |
| `runcomfy-cli` | runcomfy-cli | `automation` | `validated` |
| `rust` | rust | `automation` | `validated` |
| `rust-async-patterns` | rust-async-patterns | `automation` | `validated` |
| `rust-pro` | rust-pro | `automation` | `validated` |
| `saas-multi-tenant` | saas-multi-tenant | `automation` | `validated` |
| `safe-refactor` | safe-refactor | `automation` | `validated` |
| `sandbox-migrate-to-next` | sandbox-migrate-to-next | `automation` | `validated` |
| `sandbox-next` | sandbox-next | `automation` | `validated` |
| `sandbox-npm-install` | sandbox-npm-install | `automation` | `validated` |
| `sandbox-stable` | sandbox-stable | `automation` | `validated` |
| `sankhya-dashboard-html-jsp-custom-best-pratices` | sankhya-dashboard-html-jsp-custom-best-pratices | `automation` | `validated` |
| `scala-pro` | scala-pro | `automation` | `validated` |
| `scaling-qps` | qdrant-scaling-qps | `automation` | `validated` |
| `scanpy` | scanpy | `automation` | `validated` |
| `scikit-learn` | scikit-learn | `automation` | `validated` |
| `sdk-dx` | sdk-dx | `automation` | `validated` |
| `self-hosted-funnel-launch` | self-hosted-funnel-launch | `automation` | `validated` |
| `semantic-kernel` | semantic-kernel | `automation` | `validated` |
| `sendblue-api` | sendblue-api | `automation` | `validated` |
| `sendblue-cli` | sendblue-cli | `automation` | `validated` |
| `sendblue-notify` | sendblue-notify | `automation` | `validated` |
| `senior-architect` | senior-architect | `automation` | `validated` |
| `senior-fullstack` | senior-fullstack | `automation` | `validated` |
| `seo-authority-builder` | seo-authority-builder | `automation` | `validated` |
| `service-mesh-expert` | service-mesh-expert | `automation` | `validated` |
| `service-mesh-observability` | service-mesh-observability | `automation` | `validated` |
| `shellcheck-configuration` | shellcheck-configuration | `automation` | `validated` |
| `shipping-and-launch` | shipping-and-launch | `automation` | `validated` |
| `skill-creator-ms` | skill-creator-ms | `automation` | `validated` |
| `skill-rails-upgrade` | skill-rails-upgrade | `automation` | `validated` |
| `skill-router` | skill-router | `automation` | `validated` |
| `skill-seekers` | skill-seekers | `automation` | `validated` |
| `slack-to-teams` | slack-to-teams | `automation` | `validated` |
| `slang-shader-engineer` | slang-shader-engineer | `automation` | `validated` |
| `slideops` | slideops | `automation` | `validated` |
| `smart-git-automation` | smart-git-automation | `automation` | `validated` |
| `snowflake-semanticview` | snowflake-semanticview | `automation` | `validated` |
| `socialclaw` | socialclaw | `automation` | `validated` |
| `speak-summary` | speak-summary | `automation` | `validated` |
| `sponsor-finder` | sponsor-finder | `automation` | `validated` |
| `squirrel` | squirrel | `automation` | `validated` |
| `sred-project-organizer` | sred-project-organizer | `automation` | `validated` |
| `sred-work-summary` | sred-work-summary | `automation` | `validated` |
| `sshepherd` | sshepherd | `automation` | `validated` |
| `suggest-awesome-github-copilot-instructions` | suggest-awesome-github-copilot-instructions | `automation` | `validated` |
| `suggest-awesome-github-copilot-skills` | suggest-awesome-github-copilot-skills | `automation` | `validated` |
| `super-code` | super-code | `automation` | `validated` |
| `supply-chain-security` | supply-chain-security | `automation` | `validated` |
| `survey-generator` | survey-generator | `automation` | `validated` |
| `sveltekit` | sveltekit | `automation` | `validated` |
| `swiftui-expert-skill` | swiftui-expert-skill | `automation` | `validated` |
| `swiftui-performance-audit` | swiftui-performance-audit | `automation` | `validated` |
| `swiftui-view-refactor` | swiftui-view-refactor | `automation` | `validated` |
| `sympy` | sympy | `automation` | `validated` |
| `system-commandline-cli` | system-commandline-cli | `automation` | `validated` |
| `systematic-debugging` | systematic-debugging | `automation` | `validated` |
| `systems-programming-rust-project` | systems-programming-rust-project | `automation` | `validated` |
| `tavily-web` | tavily-web | `automation` | `validated` |
| `tdd-workflows-tdd-green` | tdd-workflows-tdd-green | `automation` | `validated` |
| `tdd-workflows-tdd-refactor` | tdd-workflows-tdd-refactor | `automation` | `validated` |
| `team-collaboration-issue` | team-collaboration-issue | `automation` | `validated` |
| `teams-app-developer` | teams-app-developer | `automation` | `validated` |
| `tech-matrix` | tech-matrix | `automation` | `validated` |
| `technical-change-tracker` | technical-change-tracker | `automation` | `validated` |
| `technical-tutorials` | technical-tutorials | `automation` | `validated` |
| `technology-stack-blueprint-generator` | technology-stack-blueprint-generator | `automation` | `validated` |
| `telegram` | telegram | `automation` | `validated` |
| `telegram-bot-builder` | telegram-bot-builder | `automation` | `validated` |
| `telegram-bot-messaging` | telegram-bot-messaging | `automation` | `validated` |
| `telegram-mini-app` | telegram-mini-app | `automation` | `validated` |
| `templates` | templates | `automation` | `validated` |
| `temporal-golang-pro` | temporal-golang-pro | `automation` | `validated` |
| `temporal-python-pro` | temporal-python-pro | `automation` | `validated` |
| `terraform-aws-modules` | terraform-aws-modules | `automation` | `validated` |
| `terraform-infrastructure` | terraform-infrastructure | `automation` | `validated` |
| `terraform-module-library` | terraform-module-library | `automation` | `validated` |
| `terraform-skill` | terraform-skill | `automation` | `validated` |
| `terraform-specialist` | terraform-specialist | `automation` | `validated` |
| `tmux` | tmux | `automation` | `validated` |
| `to-issues` | to-issues | `automation` | `validated` |
| `track-management` | track-management | `automation` | `validated` |
| `transformers-js` | transformers-js | `automation` | `validated` |
| `tree-ring-memory` | tree-ring-memory | `automation` | `validated` |
| `trpc-fullstack` | trpc-fullstack | `automation` | `validated` |
| `turborepo-caching` | turborepo-caching | `automation` | `validated` |
| `tutorial-engineer` | tutorial-engineer | `automation` | `validated` |
| `twilio-communications` | twilio-communications | `automation` | `validated` |
| `typescript` | typescript | `automation` | `validated` |
| `typescript-advanced-types` | typescript-advanced-types | `automation` | `validated` |
| `typescript-expert` | typescript-expert | `automation` | `validated` |
| `typescript-pro` | typescript-pro | `automation` | `validated` |
| `typespec-api-operations` | typespec-api-operations | `automation` | `validated` |
| `typespec-create-api-plugin` | typespec-create-api-plugin | `automation` | `validated` |
| `ui-screenshots` | ui-screenshots | `automation` | `validated` |
| `uncle-bob-craft` | uncle-bob-craft | `automation` | `validated` |
| `unified-ai-gateway` | unified-ai-gateway | `automation` | `validated` |
| `uniprot-database` | uniprot-database | `automation` | `validated` |
| `unreal-engine-cpp-pro` | unreal-engine-cpp-pro | `automation` | `validated` |
| `unslop` | unslop | `automation` | `validated` |
| `unslop-commit` | unslop-commit | `automation` | `validated` |
| `unslop-review` | unslop-review | `automation` | `validated` |
| `update-avm-modules-in-bicep` | update-avm-modules-in-bicep | `automation` | `validated` |
| `update-swiftui-apis` | update-swiftui-apis | `automation` | `validated` |
| `upgrading-expo` | upgrading-expo | `automation` | `validated` |
| `upstash-ratelimit` | upstash-ratelimit | `automation` | `validated` |
| `upstash-redis` | upstash-redis | `automation` | `validated` |
| `us-property-data` | us-property-data | `automation` | `validated` |
| `usage-based-pricing` | usage-based-pricing | `automation` | `validated` |
| `user-thoughts` | user-thoughts | `automation` | `validated` |
| `using-git-worktrees` | using-git-worktrees | `automation` | `validated` |
| `using-neon` | using-neon | `automation` | `validated` |
| `uv-package-manager` | uv-package-manager | `automation` | `validated` |
| `vardoger-analyze` | vardoger-analyze | `automation` | `validated` |
| `vcpkg` | vcpkg | `automation` | `validated` |
| `vercel-ai-sdk-expert` | vercel-ai-sdk-expert | `automation` | `validated` |
| `vercel-automation` | vercel-automation | `automation` | `validated` |
| `vercel-cli-with-tokens` | vercel-cli-with-tokens | `automation` | `validated` |
| `vercel-deployment` | vercel-deployment | `automation` | `validated` |
| `vercel-sandbox` | vercel-sandbox | `automation` | `validated` |
| `verify` | verify | `automation` | `validated` |
| `vertical-scaling` | qdrant-vertical-scaling | `automation` | `validated` |
| `vexor-cli` | vexor-cli | `automation` | `validated` |
| `vibe-code-cleanup` | vibe-code-cleanup | `automation` | `validated` |
| `vibecode-production-qa-validator` | vibecode-production-qa-validator | `automation` | `validated` |
| `vibers-code-review` | vibers-code-review | `automation` | `validated` |
| `viboscope` | viboscope | `automation` | `validated` |
| `voice-ai-engine-development` | voice-ai-engine-development | `automation` | `validated` |
| `vscode-extension-guide-en` | vscode-extension-guide-en | `automation` | `validated` |
| `wgm` | wgm | `automation` | `validated` |
| `whatsapp-cloud-api` | whatsapp-cloud-api | `automation` | `validated` |
| `wiki-ado-convert` | wiki-ado-convert | `automation` | `validated` |
| `wiki-agents-md` | wiki-agents-md | `automation` | `validated` |
| `wiki-architect` | wiki-architect | `automation` | `validated` |
| `wiki-builder` | wiki-builder | `automation` | `validated` |
| `wiki-changelog` | wiki-changelog | `automation` | `validated` |
| `wiki-onboarding` | wiki-onboarding | `automation` | `validated` |
| `wiki-page-writer` | wiki-page-writer | `automation` | `validated` |
| `wiki-qa` | wiki-qa | `automation` | `validated` |
| `wiki-researcher` | wiki-researcher | `automation` | `validated` |
| `windows-shell-reliability` | windows-shell-reliability | `automation` | `validated` |
| `winmd-api-search` | winmd-api-search | `automation` | `validated` |
| `wordpress-plugin-development` | wordpress-plugin-development | `automation` | `validated` |
| `workflow-patterns` | workflow-patterns | `automation` | `validated` |
| `workshop-create` | workshop-create | `automation` | `validated` |
| `wrangler` | wrangler | `automation` | `validated` |
| `write-swift` | write-swift | `automation` | `validated` |
| `x-twitter-scraper` | x-twitter-scraper | `automation` | `validated` |
| `x402-express-wrapper` | x402-express-wrapper | `automation` | `validated` |
| `xcode-project-setup` | xcode-project-setup | `automation` | `validated` |
| `yes-md` | yes-md | `automation` | `validated` |
| `zcode-delegate` | zcode-delegate | `automation` | `validated` |
| `zod-validation-expert` | zod-validation-expert | `automation` | `validated` |
| `zustand-store-ts` | zustand-store-ts | `automation` | `validated` |

## 4. Invariantes de Execução
1. **Contratos Zod Estritos:** Validação de entradas e saídas antes e após a execução.
2. **Isolamento de Efeitos:** Execução idempotente sem poluição do estado global.
3. **Resiliência e Fallback:** Circuit breaker configurado com teto de 3 retentativas.
