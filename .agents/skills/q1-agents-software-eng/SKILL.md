---
name: q1-agents-software-eng
description: Hub de habilidades de desenvolvimento de software, arquitetura de sistemas, engenharia de código full-stack, refatoração e ferramentas de linguagem da Q1 Digital.
---

# 💻 Q1 Software Engineering & Architecture Hub

## 1. Quando usar (Triggers de Ativação)
- Ative para desenvolvimento full-stack, refatoração de código, padrões de projeto, arquitetura de microsserviços e implementação.
- Total de habilidades especializadas indexadas neste Hub: **115 skills**.
- Execução orientada a contratos Zod, garantindo determinismo, idempotência e ausência de efeitos colaterais.

## 2. Visão Geral e Arquitetura
```mermaid
graph LR
    User([Chamada de Agente]) --> Hub[Q1-AGENTS-SOFTWARE-ENG]
    Hub --> Router[Roteador Semântico / Intent Matcher]
    Router --> Catalog[Catálogo de 115 Habilidades]
    Catalog --> Executor[Execução Idempotente com Circuit Breaker <= 3]
```

## 3. Catálogo de Habilidades (115 Skills Auditadas e Validadas)

| ID da Skill | Nome Canônico | Domínio | Status |
| :--- | :--- | :---: | :---: |
| `agent-development-357638e658f4` | Agent Development | `agents` | `validated` |
| `agent-development-d5150de27588` | agent-development | `agents` | `validated` |
| `agents-cli-langchain` | agents-cli-langchain | `agents` | `validated` |
| `agents-cli-langchain-8dbdfc783f51` | agents-cli-langchain | `agents` | `validated` |
| `agents-manager` | agents-manager | `agents` | `validated` |
| `algorithmic-art-acfb6d1cd4b8` | algorithmic-art | `agents` | `validated` |
| `brand-guidelines-23db869bd00f` | brand-guidelines | `agents` | `validated` |
| `build-mcp-app` | build-mcp-app | `agents` | `validated` |
| `build-mcp-app-0843c32981ad` | build-mcp-app | `agents` | `validated` |
| `build-mcp-server` | build-mcp-server | `agents` | `validated` |
| `build-mcp-server-f7f8031fd58c` | build-mcp-server | `agents` | `validated` |
| `build-mcpb` | build-mcpb | `agents` | `validated` |
| `build-mcpb-d09a17ebab92` | build-mcpb | `agents` | `validated` |
| `caveman-stats` | caveman-stats | `agents` | `validated` |
| `ci-49b0cfe15514` | ci-49b0cfe15514-skill | `agents` | `validated` |
| `ci-flaky-patrol-e623f429a9cc` | ci-flaky-patrol | `agents` | `validated` |
| `claude-api-098ed11c2ebe` | claude-api | `agents` | `validated` |
| `code-breaking-changes-2071d72add97` | code-breaking-changes | `agents` | `validated` |
| `code-review-58883cfbad7f` | code-review | `agents` | `validated` |
| `code-review-change-size` | code-review-change-size | `agents` | `validated` |
| `code-review-change-size-28c099afff8e` | code-review-change-size | `agents` | `validated` |
| `code-review-context` | code-review-context | `agents` | `validated` |
| `code-review-context-e7fe3b2efe15` | code-review-context | `agents` | `validated` |
| `code-review-testing-518b04207c62` | code-review-testing | `agents` | `validated` |
| `code-reviewer-c534aa58e263` | code-reviewer | `agents` | `validated` |
| `codegraph-8af05e3f7344` | codegraph | `agents` | `validated` |
| `codegraph-qa-84d3a0de75ee` | codegraph-qa | `agents` | `validated` |
| `codex-pr-body-1a85568b4bb5` | codex-pr-body | `agents` | `validated` |
| `codex-worker` | codex-worker | `agents` | `validated` |
| `codex-worker-1f31761459c5` | codex-worker | `agents` | `validated` |
| `command-development-1e21d17c0ba4` | command-development | `agents` | `validated` |
| `command-development-3faa1ed55a9e` | Command Development | `agents` | `validated` |
| `dashboard-builder-e1809ce3bdcc` | dashboard-builder | `agents` | `validated` |
| `decision-algorithms-founders` | decision-algorithms-founders | `agents` | `validated` |
| `define-goal-6c5d5d48a858` | define-goal | `agents` | `validated` |
| `deflake-cdfc775c0bb6` | deflake | `agents` | `validated` |
| `desktop-brand-builder-bad8993d3039` | desktop-brand-builder | `agents` | `validated` |
| `dnr-respond-4739f8d3cd24` | dnr-respond | `agents` | `validated` |
| `docs-changelog-376cd5c82b45` | docs-changelog | `agents` | `validated` |
| `docs-update-from-diff-4777e0db24cd` | docs-update-from-diff | `agents` | `validated` |
| `e2e-testing` | e2e-testing | `agents` | `validated` |
| `e2e-testing-fff7ae9536bd` | e2e-testing | `agents` | `validated` |
| `feat-dev-3fbe0b06bec4` | feat-dev | `agents` | `validated` |
| `feature-smoke-test` | feature-smoke-test | `agents` | `validated` |
| `feature-smoke-test-baade86d9377` | feature-smoke-test | `agents` | `validated` |
| `figma-4cd8ce8b0fc5` | figma | `agents` | `validated` |
| `figma-code-connect-components-0ed32e570f75` | figma-code-connect-components | `agents` | `validated` |
| `gemini-api-dev` | gemini-api-dev | `agents` | `validated` |
| `gemini-api-dev-fd3b74dfab18` | gemini-api-dev | `agents` | `validated` |
| `gemini-live-api-dev-7a0ce9d665b3` | gemini-live-api-dev | `agents` | `validated` |
| `gemini-omni-flash-api-4abc4e55cbb8` | gemini-omni-flash-api | `agents` | `validated` |
| `gen-changesets-ef3100a1625d` | gen-changesets | `agents` | `validated` |
| `gen-rust-2f6c2868d015` | gen-rust | `agents` | `validated` |
| `gh-address-comments-a137eabadc01` | gh-address-comments | `agents` | `validated` |
| `gh-fix-ci-2b63407ca8fd` | gh-fix-ci | `agents` | `validated` |
| `github-issue-creator-0ea740dbe117` | github-issue-creator | `agents` | `validated` |
| `goal-draft-63c137247e91` | goal-draft | `agents` | `validated` |
| `google-agents-cli-adk-code` | google-agents-cli-adk-code | `agents` | `validated` |
| `google-agents-cli-adk-code-19bd258832a4` | google-agents-cli-adk-code | `agents` | `validated` |
| `google-agents-cli-adk-code-300ff70f0c27` | google-agents-cli-adk-code | `agents` | `validated` |
| `google-agents-cli-deploy-4732e8f16a8f` | google-agents-cli-deploy | `agents` | `validated` |
| `google-agents-cli-deploy-fd619a523fc1` | google-agents-cli-deploy | `agents` | `validated` |
| `google-agents-cli-observability` | google-agents-cli-observability | `agents` | `validated` |
| `google-agents-cli-observability-291f4e63df9f` | google-agents-cli-observability | `agents` | `validated` |
| `google-agents-cli-observability-4d26ba8ea004` | google-agents-cli-observability | `agents` | `validated` |
| `google-agents-cli-publish` | google-agents-cli-publish | `agents` | `validated` |
| `google-agents-cli-publish-00050e6d5cfe` | google-agents-cli-publish | `agents` | `validated` |
| `google-agents-cli-publish-167b74dee158` | google-agents-cli-publish | `agents` | `validated` |
| `google-agents-cli-scaffold-1087d19146d8` | google-agents-cli-scaffold | `agents` | `validated` |
| `google-agents-cli-scaffold-3000d5e28638` | google-agents-cli-scaffold | `agents` | `validated` |
| `google-agents-cli-workflow` | google-agents-cli-workflow | `agents` | `validated` |
| `google-agents-cli-workflow-b38de6d5f5f2` | google-agents-cli-workflow | `agents` | `validated` |
| `google-agents-cli-workflow-dfe126143ea2` | google-agents-cli-workflow | `agents` | `validated` |
| `hook-development` | Hook Development | `agents` | `validated` |
| `hook-development-322e2099c69e` | Hook Development | `agents` | `validated` |
| `hook-development-6e337de2f477` | hook-development | `agents` | `validated` |
| `hosted-agents` | hosted-agents | `agents` | `validated` |
| `jupyter-notebook-e991e4002526` | jupyter-notebook | `agents` | `validated` |
| `kimi-cli-help-60db3f0abd87` | kimi-cli-help | `agents` | `validated` |
| `mcp-builder-12ace7957760` | mcp-builder | `agents` | `validated` |
| `migrate-to-codex` | migrate-to-codex | `agents` | `validated` |
| `migrate-to-codex-bcfe8455e0c7` | migrate-to-codex | `agents` | `validated` |
| `neon-postgres-branches-a5dfafcd9d7a` | neon-postgres-branches | `agents` | `validated` |
| `openai-docs-f2dc14978db5` | openai-docs | `agents` | `validated` |
| `path-types-cd93a490e135` | path-types | `agents` | `validated` |
| `playground-ae0964cddd08` | playground | `agents` | `validated` |
| `plugin-creator-ee9fb48ddbc2` | plugin-creator | `agents` | `validated` |
| `pr-address-comments-aec9c380e8e8` | pr-address-comments | `agents` | `validated` |
| `prepare-pr-db2241273168` | prepare-pr | `agents` | `validated` |
| `quickstart-06cdd6309d52` | quickstart | `agents` | `validated` |
| `qwen-code-claw` | qwen-code-claw | `agents` | `validated` |
| `qwen-code-claw-b5d0cf48cce8` | qwen-code-claw | `agents` | `validated` |
| `react-vite-dashboard-70fdf3502c6c` | react-vite-dashboard | `agents` | `validated` |
| `receipts-ac5895b71ea0` | receipts | `agents` | `validated` |
| `recursive-subgoal-decomposer` | recursive-subgoal-decomposer | `agents` | `validated` |
| `remote-tests-51764d66dc53` | remote-tests | `agents` | `validated` |
| `skill-development` | Skill Development | `agents` | `validated` |
| `skill-development-1f1e6cda8983` | Skill Development | `agents` | `validated` |
| `skill-development-3c0bdc35055c` | skill-development | `agents` | `validated` |
| `stitch-code-to-design-fa63dcd8b5e2` | stitch::code-to-design | `agents` | `validated` |
| `stitch-extract-static-html-789b80f5f276` | stitch::extract-static-html | `agents` | `validated` |
| `stitch-react-components-0809bca47f4d` | stitch::react-components | `agents` | `validated` |
| `stitch-react-native-cadd48fb3e99` | stitch::react-native | `agents` | `validated` |
| `subagent-driven-development` | subagent-driven-development | `agents` | `validated` |
| `test-tui` | test-tui | `agents` | `validated` |
| `test-tui-cafd28a65547` | test-tui | `agents` | `validated` |
| `theme-factory-0fce23e2dbfd` | theme-factory | `agents` | `validated` |
| `tmux-real-user-testing-470eebbe40b5` | tmux-real-user-testing | `agents` | `validated` |
| `translate-docs-6b10518de6db` | translate-docs | `agents` | `validated` |
| `tui-tester` | tui-tester | `agents` | `validated` |
| `tui-tester-541c60d7a924` | tui-tester | `agents` | `validated` |
| `web-artifacts-builder-ca5b538de30f` | web-artifacts-builder | `agents` | `validated` |
| `webapp-testing-726e862b1a49` | webapp-testing | `agents` | `validated` |
| `writing-for-agents` | writing-for-agents | `agents` | `validated` |
| `youtube-transcript-extractor-3e0f360553cd` | YouTube Transcript Extractor | `agents` | `validated` |

## 4. Invariantes de Execução
1. **Contratos Zod Estritos:** Validação de entradas e saídas antes e após a execução.
2. **Isolamento de Efeitos:** Execução idempotente sem poluição do estado global.
3. **Resiliência e Fallback:** Circuit breaker configurado com teto de 3 retentativas.
