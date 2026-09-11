---
name: "q1-agents-cognitive-tools"
description: "Hub de ferramentas cognitivas, resolução de problemas complexos, árvores de pensamento e personas de produto."
category: "Documents, Automation & Office"
score: 90.0
rank: 500
version: "1.0.0"
author: "Q1 Agent Stack & Ecosystem"
---

# q1-agents-cognitive-tools

## Quando Usar / Triggers de Ativação
Esta habilidade é ativada em pipelines autônomos quando identificada a intenção funcional correspondente.

## Contratos Zod & Circuit Breakers
- maxAttempts: 3
- timeoutMs: 120000
- evidenceRequired: true

## Descrição e Fluxo Operacional
# 🧠 Q1 Cognitive Personas & Problem Solvers Hub (Parte 2)

## 1. Quando usar (Triggers de Ativação)
- Ative para resolução de problemas ambíguos, árvores de busca, personas consultivas e prompts especializados.
- Total de habilidades especializadas indexadas neste Hub: **276 skills**.
- Execução orientada a contratos Zod, garantindo determinismo, idempotência e ausência de efeitos colaterais.

## 2. Visão Geral e Arquitetura
```mermaid
graph LR
    User([Chamada de Agente]) --> Hub[Q1-AGENTS-COGNITIVE-TOOLS]
    Hub --> Router[Roteador Semântico / Intent Matcher]
    Router --> Catalog[Catálogo de 276 Habilidades]
    Catalog --> Executor[Execução Idempotente com Circuit Breaker <= 3]
```

## 3. Catálogo de Habilidades (276 Skills Auditadas e Validadas)

| ID da Skill | Nome Canônico | Domínio | Status |
| :--- | :--- | :---: | :---: |
| `folder-specific-claude-and-agents-md` | folder-specific-claude-and-agents-md | `agents` | `validated` |
| `foundry-agent-sync` | foundry-agent-sync | `agents` | `validated` |
| `foundry-hosted-agent-copilotkit` | foundry-hosted-agent-copilotkit | `agents` | `validated` |
| `full-output-enforcement` | full-output-enforcement | `agents` | `validated` |
| `gemini-api-integration` | gemini-api-integration | `agents` | `validated` |
| `gemini-interactions-api` | gemini-interactions-api | `agents` | `validated` |
| `geminiignore-finops` | geminiignore-finops | `agents` | `validated` |
| `generate-image` | generate-image | `agents` | `validated` |
| `geo-fundamentals` | geo-fundamentals | `agents` | `validated` |
| `ghidra-reverse` | ghidra-reverse | `agents` | `validated` |
| `gitlab-automation` | gitlab-automation | `agents` | `validated` |
| `glm-master-skill` | glm-master-skill | `agents` | `validated` |
| `glmocr-sdk` | glmocr-sdk | `agents` | `validated` |
| `glmv-grounding` | glmv-grounding | `agents` | `validated` |
| `global-chat-agent-discovery` | global-chat-agent-discovery | `agents` | `validated` |
| `go-mcp-server-generator` | go-mcp-server-generator | `agents` | `validated` |
| `goal-loop` | goal-loop | `agents` | `validated` |
| `grok-build` | grok-build | `agents` | `validated` |
| `grok-delegate` | grok-delegate | `agents` | `validated` |
| `gtm-ai-gtm` | gtm-ai-gtm | `agents` | `validated` |
| `gws-modelarmor-sanitize-prompt` | gws-modelarmor-sanitize-prompt | `agents` | `validated` |
| `headline-psychologist` | headline-psychologist | `agents` | `validated` |
| `helium-mcp` | helium-mcp | `agents` | `validated` |
| `helpdesk-automation` | helpdesk-automation | `agents` | `validated` |
| `hf-cli` | hf-cli | `agents` | `validated` |
| `hf-mcp` | hf-mcp | `agents` | `validated` |
| `hf-mem` | hf-mem | `agents` | `validated` |
| `hierarchical-agent-memory` | hierarchical-agent-memory | `agents` | `validated` |
| `hig-components-controls` | hig-components-controls | `agents` | `validated` |
| `hig-components-search` | hig-components-search | `agents` | `validated` |
| `hugging-face-cli` | hugging-face-cli | `agents` | `validated` |
| `hugging-face-jobs` | hugging-face-jobs | `agents` | `validated` |
| `hybrid-search-implementation` | hybrid-search-implementation | `agents` | `validated` |
| `ida-reverse` | ida-reverse | `agents` | `validated` |
| `idea-autopsy` | idea-autopsy | `agents` | `validated` |
| `ilya-sutskever` | ilya-sutskever | `agents` | `validated` |
| `incident-response-incident-response` | incident-response-incident-response | `agents` | `validated` |
| `infinite-gratitude` | infinite-gratitude | `agents` | `validated` |
| `intercom-automation` | intercom-automation | `agents` | `validated` |
| `ios-debugger-agent` | ios-debugger-agent | `agents` | `validated` |
| `java-mcp-server-generator` | java-mcp-server-generator | `agents` | `validated` |
| `jira-automation` | jira-automation | `agents` | `validated` |
| `jobgpt` | jobgpt | `agents` | `validated` |
| `js-reverse` | js-reverse | `agents` | `validated` |
| `kimi-delegate` | kimi-delegate | `agents` | `validated` |
| `kubestellar-console` | kubestellar-console | `agents` | `validated` |
| `lambda-lang` | lambda-lang | `agents` | `validated` |
| `langchain-architecture` | langchain-architecture | `agents` | `validated` |
| `langgraph` | langgraph | `agents` | `validated` |
| `lark-meeting` | lark-meeting | `agents` | `validated` |
| `last30days` | last30days | `agents` | `validated` |
| `linear-automation` | linear-automation | `agents` | `validated` |
| `llm-app-patterns` | llm-app-patterns | `agents` | `validated` |
| `llm-application-dev-langchain-agent` | llm-application-dev-langchain-agent | `agents` | `validated` |
| `llm-application-dev-prompt-optimize` | llm-application-dev-prompt-optimize | `agents` | `validated` |
| `llm-council` | llm-council | `agents` | `validated` |
| `llm-ops` | llm-ops | `agents` | `validated` |
| `llm-prompt-optimizer` | llm-prompt-optimizer | `agents` | `validated` |
| `llm-security` | llm-security | `agents` | `validated` |
| `llm-structured-output` | llm-structured-output | `agents` | `validated` |
| `local-llm-expert` | local-llm-expert | `agents` | `validated` |
| `loss-aversion-designer` | loss-aversion-designer | `agents` | `validated` |
| `m365-agents-dotnet` | m365-agents-dotnet | `agents` | `validated` |
| `m365-agents-py` | m365-agents-py | `agents` | `validated` |
| `m365-agents-ts` | m365-agents-ts | `agents` | `validated` |
| `make-automation` | make-automation | `agents` | `validated` |
| `manage-skills` | manage-skills | `agents` | `validated` |
| `mcp-cli` | mcp-cli | `agents` | `validated` |
| `mcp-copilot-studio-server-generator` | mcp-copilot-studio-server-generator | `agents` | `validated` |
| `mcp-create-adaptive-cards` | mcp-create-adaptive-cards | `agents` | `validated` |
| `mcp-create-declarative-agent` | mcp-create-declarative-agent | `agents` | `validated` |
| `mcp-deploy-manage-agents` | mcp-deploy-manage-agents | `agents` | `validated` |
| `mcp-implementation-security-review` | mcp-implementation-security-review | `agents` | `validated` |
| `mcp-release-qa` | mcp-release-qa | `agents` | `validated` |
| `mcp-security-audit` | mcp-security-audit | `agents` | `validated` |
| `mcp-tool-developer` | mcp-tool-developer | `agents` | `validated` |
| `mercury-mcp` | mercury-mcp | `agents` | `validated` |
| `mesh-memory` | mesh-memory | `agents` | `validated` |
| `microsoft-agent-framework` | microsoft-agent-framework | `agents` | `validated` |
| `microsoft-teams-automation` | microsoft-teams-automation | `agents` | `validated` |
| `minimize-latency` | qdrant-minimize-latency | `agents` | `validated` |
| `miro-automation` | miro-automation | `agents` | `validated` |
| `mixpanel-automation` | mixpanel-automation | `agents` | `validated` |
| `moatmri` | moatmri | `agents` | `validated` |
| `molykit` | molykit | `agents` | `validated` |
| `monday-automation` | monday-automation | `agents` | `validated` |
| `monte-carlo-analyze-root-cause` | monte-carlo-analyze-root-cause | `agents` | `validated` |
| `monte-carlo-monitoring-advisor` | monte-carlo-monitoring-advisor | `agents` | `validated` |
| `monte-carlo-performance-diagnosis` | monte-carlo-performance-diagnosis | `agents` | `validated` |
| `monte-carlo-remediation` | monte-carlo-remediation | `agents` | `validated` |
| `monte-carlo-storage-cost-analysis` | monte-carlo-storage-cost-analysis | `agents` | `validated` |
| `multi-agent-architect` | multi-agent-architect | `agents` | `validated` |
| `multi-agent-task-orchestrator` | multi-agent-task-orchestrator | `agents` | `validated` |
| `multi-source-search` | multi-source-search | `agents` | `validated` |
| `mvvm-toolkit` | mvvm-toolkit | `agents` | `validated` |
| `n8n-agents` | n8n-agents | `agents` | `validated` |
| `n8n-code-tool` | n8n-code-tool | `agents` | `validated` |
| `n8n-mcp-tools-expert` | n8n-mcp-tools-expert | `agents` | `validated` |
| `n8n-multi-instance` | n8n-multi-instance | `agents` | `validated` |
| `n8n-subworkflows` | n8n-subworkflows | `agents` | `validated` |
| `neon` | neon | `agents` | `validated` |
| `neon-ai-gateway` | neon-ai-gateway | `agents` | `validated` |
| `neon-postgres` | neon-postgres | `agents` | `validated` |
| `news-sentiment-engine` | news-sentiment-engine | `agents` | `validated` |
| `nft-standards` | nft-standards | `agents` | `validated` |
| `nika` | nika | `agents` | `validated` |
| `not-human-search-mcp` | not-human-search-mcp | `agents` | `validated` |
| `notion-automation` | notion-automation | `agents` | `validated` |
| `odw` | odw | `agents` | `validated` |
| `onboarding-psychologist` | onboarding-psychologist | `agents` | `validated` |
| `one-drive-automation` | one-drive-automation | `agents` | `validated` |
| `open-dynamic-workflows` | open-dynamic-workflows | `agents` | `validated` |
| `opencode-delegate` | opencode-delegate | `agents` | `validated` |
| `optim-agent` | optim-agent | `agents` | `validated` |
| `orca-replay` | orca-replay | `agents` | `validated` |
| `orchestrate` | orchestrate | `agents` | `validated` |
| `orchestrate-batch-refactor` | orchestrate-batch-refactor | `agents` | `validated` |
| `outlook-calendar-automation` | outlook-calendar-automation | `agents` | `validated` |
| `pagerduty-automation` | pagerduty-automation | `agents` | `validated` |
| `parallel-agents` | parallel-agents | `agents` | `validated` |
| `parallel-search-mcp` | parallel-search-mcp | `agents` | `validated` |
| `pentest-tools` | pentest-tools | `agents` | `validated` |
| `performance-testing-review-multi-agent-review` | performance-testing-review-multi-agent-review | `agents` | `validated` |
| `php` | php | `agents` | `validated` |
| `php-mcp-server-generator` | php-mcp-server-generator | `agents` | `validated` |
| `pi-custom-model` | pi-custom-model | `agents` | `validated` |
| `pi-delegate` | pi-delegate | `agents` | `validated` |
| `pilot-protocol` | pilot-protocol | `agents` | `validated` |
| `pinecone-rag` | pinecone-rag | `agents` | `validated` |
| `pipecat-friday-agent` | pipecat-friday-agent | `agents` | `validated` |
| `polis-protocol` | polis-protocol | `agents` | `validated` |
| `polis-protocol-a-self-optimizing-city-of-agents` | polis-protocol-a-self-optimizing-city-of-agents | `agents` | `validated` |
| `posthog-automation` | posthog-automation | `agents` | `validated` |
| `power-platform-mcp-connector-suite` | power-platform-mcp-connector-suite | `agents` | `validated` |
| `progressive-estimation` | progressive-estimation | `agents` | `validated` |
| `project-skill-audit` | project-skill-audit | `agents` | `validated` |
| `prompt-caching` | prompt-caching | `agents` | `validated` |
| `prompt-engineer` | prompt-engineer | `agents` | `validated` |
| `prompt-engineering-patterns` | prompt-engineering-patterns | `agents` | `validated` |
| `prompt-library` | prompt-library | `agents` | `validated` |
| `prompt-optimizer` | prompt-optimizer | `agents` | `validated` |
| `protect-mcp-governance` | protect-mcp-governance | `agents` | `validated` |
| `pydantic-ai` | pydantic-ai | `agents` | `validated` |
| `python-mcp-server-generator` | python-mcp-server-generator | `agents` | `validated` |
| `qdrant-model-migration` | qdrant-model-migration | `agents` | `validated` |
| `qdrant-search-quality` | qdrant-search-quality | `agents` | `validated` |
| `quit-sponsor` | quit-sponsor | `agents` | `validated` |
| `rag-engineer` | rag-engineer | `agents` | `validated` |
| `rag-implementation` | rag-implementation | `agents` | `validated` |
| `read-all-adrs` | read-all-adrs | `agents` | `validated` |
| `recallmax` | recallmax | `agents` | `validated` |
| `recipe-block-focus-time` | recipe-block-focus-time | `agents` | `validated` |
| `recipe-collect-form-responses` | recipe-collect-form-responses | `agents` | `validated` |
| `recipe-create-gmail-filter` | recipe-create-gmail-filter | `agents` | `validated` |
| `recipe-create-vacation-responder` | recipe-create-vacation-responder | `agents` | `validated` |
| `recipe-find-free-time` | recipe-find-free-time | `agents` | `validated` |
| `recipe-find-large-files` | recipe-find-large-files | `agents` | `validated` |
| `recipe-organize-drive-folder` | recipe-organize-drive-folder | `agents` | `validated` |
| `recipe-plan-weekly-schedule` | recipe-plan-weekly-schedule | `agents` | `validated` |
| `recipe-post-mortem-setup` | recipe-post-mortem-setup | `agents` | `validated` |
| `recipe-reschedule-meeting` | recipe-reschedule-meeting | `agents` | `validated` |
| `recipe-review-meet-participants` | recipe-review-meet-participants | `agents` | `validated` |
| `recipe-review-overdue-tasks` | recipe-review-overdue-tasks | `agents` | `validated` |
| `recipe-watch-drive-changes` | recipe-watch-drive-changes | `agents` | `validated` |
| `recursive-context-pruning-token-budgeting` | recursive-context-pruning-token-budgeting | `agents` | `validated` |
| `reddit-automation` | reddit-automation | `agents` | `validated` |
| `relight` | relight | `agents` | `validated` |
| `remember-interactive-programming` | remember-interactive-programming | `agents` | `validated` |
| `research-prompt` | research-prompt | `agents` | `validated` |
| `reverse-browser-automation` | reverse-browser-automation | `agents` | `validated` |
| `review-and-simplify-changes` | review-and-simplify-changes | `agents` | `validated` |
| `review-multi-agent-orchestration` | review-multi-agent-orchestration | `agents` | `validated` |
| `review-swarm` | review-swarm | `agents` | `validated` |
| `routerbase-model-gateway` | routerbase-model-gateway | `agents` | `validated` |
| `ruby-mcp-server-generator` | ruby-mcp-server-generator | `agents` | `validated` |
| `run-deep-swe` | run-deep-swe | `agents` | `validated` |
| `rust-mcp-server-generator` | rust-mcp-server-generator | `agents` | `validated` |
| `saga-orchestration` | saga-orchestration | `agents` | `validated` |
| `sam-altman` | sam-altman | `agents` | `validated` |
| `sandbase-mcp` | sandbase-mcp | `agents` | `validated` |
| `satori` | satori | `agents` | `validated` |
| `scaling-query-volume` | qdrant-scaling-query-volume | `agents` | `validated` |
| `search-speed-optimization` | qdrant-search-speed-optimization | `agents` | `validated` |
| `search-strategies` | qdrant-search-strategies | `agents` | `validated` |
| `segment-automation` | segment-automation | `agents` | `validated` |
| `sentry-automation` | sentry-automation | `agents` | `validated` |
| `seo-geo` | seo-geo | `agents` | `validated` |
| `seo-technical` | seo-technical | `agents` | `validated` |
| `setup-my-iq` | setup-my-iq | `agents` | `validated` |
| `shader-programming-glsl` | shader-programming-glsl | `agents` | `validated` |
| `shopify-automation` | shopify-automation | `agents` | `validated` |
| `short` | short | `agents` | `validated` |
| `shuffle-json-data` | shuffle-json-data | `agents` | `validated` |
| `signal-write` | signal-write | `agents` | `validated` |
| `similarity-search-patterns` | similarity-search-patterns | `agents` | `validated` |
| `simplify-code` | simplify-code | `agents` | `validated` |
| `skill-check` | skill-check | `agents` | `validated` |
| `skill-developer` | skill-developer | `agents` | `validated` |
| `skill-improver` | skill-improver | `agents` | `validated` |
| `skill-issue` | skill-issue | `agents` | `validated` |
| `skill-optimizer` | skill-optimizer | `agents` | `validated` |
| `skill-scanner` | skill-scanner | `agents` | `validated` |
| `skill-suggester` | skill-suggester | `agents` | `validated` |
| `skyvern-browser-automation` | skyvern-browser-automation | `agents` | `validated` |
| `slack` | slack | `agents` | `validated` |
| `spec-driven-loop` | spec-driven-loop | `agents` | `validated` |
| `speckit-updater` | speckit-updater | `agents` | `validated` |
| `square-automation` | square-automation | `agents` | `validated` |
| `src-hunter` | src-hunter | `agents` | `validated` |
| `steno-mode` | steno-mode | `agents` | `validated` |
| `steve-jobs` | steve-jobs | `agents` | `validated` |
| `structured-autonomy-implement` | structured-autonomy-implement | `agents` | `validated` |
| `subagent-orchestrator` | subagent-orchestrator | `agents` | `validated` |
| `suggest-awesome-github-copilot-agents` | suggest-awesome-github-copilot-agents | `agents` | `validated` |
| `supabase-automation` | supabase-automation | `agents` | `validated` |
| `superpowers-lab` | superpowers-lab | `agents` | `validated` |
| `swift-mcp-server-generator` | swift-mcp-server-generator | `agents` | `validated` |
| `taisly-social-media-posting` | taisly-social-media-posting | `agents` | `validated` |
| `talivia-agent-kit` | talivia-agent-kit | `agents` | `validated` |
| `task-intelligence` | task-intelligence | `agents` | `validated` |
| `telegram-automation` | telegram-automation | `agents` | `validated` |
| `textme` | textme | `agents` | `validated` |
| `threat-intelligence` | threat-intelligence | `agents` | `validated` |
| `threejs-lighting` | threejs-lighting | `agents` | `validated` |
| `time-ledger` | time-ledger | `agents` | `validated` |
| `tiny-stepping` | tiny-stepping | `agents` | `validated` |
| `tldr-prompt` | tldr-prompt | `agents` | `validated` |
| `todoist-automation` | todoist-automation | `agents` | `validated` |
| `tokenwise` | tokenwise | `agents` | `validated` |
| `tool-use-guardian` | tool-use-guardian | `agents` | `validated` |
| `trading-ledger` | trading-ledger | `agents` | `validated` |
| `train-sentence-transformers` | train-sentence-transformers | `agents` | `validated` |
| `trello-automation` | trello-automation | `agents` | `validated` |
| `trl-training` | trl-training | `agents` | `validated` |
| `trust-calibrator` | trust-calibrator | `agents` | `validated` |
| `tune-monitor` | tune-monitor | `agents` | `validated` |
| `twitter-automation` | twitter-automation | `agents` | `validated` |
| `typescript-mcp-server-generator` | typescript-mcp-server-generator | `agents` | `validated` |
| `typespec-create-agent` | typespec-create-agent | `agents` | `validated` |
| `ui-widget-developer` | ui-widget-developer | `agents` | `validated` |
| `unslop-file` | unslop-file | `agents` | `validated` |
| `unsloth-finetuning` | unsloth-finetuning | `agents` | `validated` |
| `update-llms` | update-llms | `agents` | `validated` |
| `using-n8n-mcp-skills` | using-n8n-mcp-skills | `agents` | `validated` |
| `vector-database-engineer` | vector-database-engineer | `agents` | `validated` |
| `vector-index-tuning` | vector-index-tuning | `agents` | `validated` |
| `vexor` | vexor | `agents` | `validated` |
| `vibe-delegate` | vibe-delegate | `agents` | `validated` |
| `voice-agents` | voice-agents | `agents` | `validated` |
| `voice-ai-development` | voice-ai-development | `agents` | `validated` |
| `vps-server-management` | vps-server-management | `agents` | `validated` |
| `vscode-ext-commands` | vscode-ext-commands | `agents` | `validated` |
| `warp-delegate` | warp-delegate | `agents` | `validated` |
| `warren-buffett` | warren-buffett | `agents` | `validated` |
| `weaviate` | weaviate | `agents` | `validated` |
| `weaviate-cookbooks` | weaviate-cookbooks | `agents` | `validated` |
| `web3-testing` | web3-testing | `agents` | `validated` |
| `webflow-automation` | webflow-automation | `agents` | `validated` |
| `webmcp-gen` | webmcp-gen | `agents` | `validated` |
| `webmcpify` | webmcpify | `agents` | `validated` |
| `wiki-llms-txt` | wiki-llms-txt | `agents` | `validated` |
| `workflow-orchestration-patterns` | workflow-orchestration-patterns | `agents` | `validated` |
| `workiq-copilot` | workiq-copilot | `agents` | `validated` |
| `workorai` | workorai | `agents` | `validated` |
| `wrap-up` | wrap-up | `agents` | `validated` |
| `write-coding-standards-from-file` | write-coding-standards-from-file | `agents` | `validated` |
| `writing-great-skills` | writing-great-skills | `agents` | `validated` |
| `writing-skills` | writing-skills | `agents` | `validated` |
| `yann-lecun` | yann-lecun | `agents` | `validated` |
| `yann-lecun-debate` | yann-lecun-debate | `agents` | `validated` |
| `yann-lecun-filosofia` | yann-lecun-filosofia | `agents` | `validated` |
| `yield-intelligence` | yield-intelligence | `agents` | `validated` |
| `zendesk-automation` | zendesk-automation | `agents` | `validated` |
| `zipai-optimizer` | zipai-optimizer | `agents` | `validated` |
| `zoho-crm-automation` | zoho-crm-automation | `agents` | `validated` |
| `zoom-automation` | zoom-automation | `agents` | `validated` |

## 4. Invariantes de Execução
1. **Contratos Zod Estritos:** Validação de entradas e saídas antes e após a execução.
2. **Isolamento de Efeitos:** Execução idempotente sem poluição do estado global.
3. **Resiliência e Fallback:** Circuit breaker configurado com teto de 3 retentativas.
