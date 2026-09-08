---
name: q1-agents-autonomous
description: Hub especializado de agentes autônomos, personas cognitivas, engenharia de prompts avançada e algoritmos de decisão ReAct/Swarm do ecossistema Q1 Digital.
---

# 🤖 Q1 Autonomous Agents & Cognitive Personas Hub

## 1. Quando usar (Triggers de Ativação)
- Ative para agentes autônomos, personas especializadas, deliberação cognitiva, árvores de pensamento e personas de produto.
- Total de habilidades especializadas indexadas neste Hub: **255 skills**.
- Execução orientada a contratos Zod, garantindo determinismo, idempotência e ausência de efeitos colaterais.

## 2. Visão Geral e Arquitetura
```mermaid
graph LR
    User([Chamada de Agente]) --> Hub[Q1-AGENTS-AUTONOMOUS]
    Hub --> Router[Roteador Semântico / Intent Matcher]
    Router --> Catalog[Catálogo de 255 Habilidades]
    Catalog --> Executor[Execução Idempotente com Circuit Breaker <= 3]
```

## 3. Catálogo de Habilidades (255 Skills Auditadas e Validadas)

| ID da Skill | Nome Canônico | Domínio | Status |
| :--- | :--- | :---: | :---: |
| `agent-reproduce-align` | agent-reproduce-align | `agents` | `validated` |
| `agent-reproduce-align-67b29dda403a` | agent-reproduce-align | `agents` | `validated` |
| `agent-reproduce-feature` | agent-reproduce-feature | `agents` | `validated` |
| `agent-reproduce-feature-f069999bc1a2` | agent-reproduce-feature | `agents` | `validated` |
| `agent-skill-stack` | agent-skill-stack | `agents` | `validated` |
| `agent-tui` | agent-tui | `agents` | `validated` |
| `agent-tui-14331413a21f` | agent-tui | `agents` | `validated` |
| `agentic-compass` | agentic-compass | `agents` | `validated` |
| `ai-seo` | ai-seo | `agents` | `validated` |
| `aspnet-core-a9c33d45b803` | aspnet-core | `agents` | `validated` |
| `async-pr-review-18e3eb856ac4` | async-pr-review | `agents` | `validated` |
| `auto-pr-7c5842029343` | auto-pr | `agents` | `validated` |
| `autofix-5c4c2c46b955` | autofix | `agents` | `validated` |
| `babysit-pr-687258cff0cb` | babysit-pr | `agents` | `validated` |
| `batch` | batch | `agents` | `validated` |
| `batch-734f2a522de6` | batch | `agents` | `validated` |
| `brain-ensemble-maximizer` | brain-ensemble-maximizer | `agents` | `validated` |
| `browser-use-5850980fdec6` | browser-use | `agents` | `validated` |
| `bugfix-408abf098b77` | bugfix | `agents` | `validated` |
| `canvas-design-805a7502a315` | canvas-design | `agents` | `validated` |
| `cardputer-buddy-19ff48b9203e` | cardputer-buddy | `agents` | `validated` |
| `cavecrew` | cavecrew | `agents` | `validated` |
| `caveman` | caveman | `agents` | `validated` |
| `chatgpt-apps` | chatgpt-apps | `agents` | `validated` |
| `chatgpt-apps-d06709aa7e85` | chatgpt-apps | `agents` | `validated` |
| `claude-automation-recommender` | claude-automation-recommender | `agents` | `validated` |
| `claude-automation-recommender-06d3a4bdd9cb` | claude-automation-recommender | `agents` | `validated` |
| `claude-handoff` | claude-handoff | `agents` | `validated` |
| `claude-md-improver` | claude-md-improver | `agents` | `validated` |
| `claude-md-improver-469fc1eb6065` | claude-md-improver | `agents` | `validated` |
| `claude-opus-4-5-migration` | claude-opus-4-5-migration | `agents` | `validated` |
| `claude-opus-4-5-migration-a4be78f5f343` | claude-opus-4-5-migration | `agents` | `validated` |
| `claude-security` | claude-security | `agents` | `validated` |
| `claude-security-7785149351fd` | claude-security | `agents` | `validated` |
| `cli-creator-1a67bfe1e397` | cli-creator | `agents` | `validated` |
| `cloudflare-deploy-efa37ef55320` | cloudflare-deploy | `agents` | `validated` |
| `coding-agent` | coding-agent | `agents` | `validated` |
| `cognitive-verifier-tree` | cognitive-verifier-tree | `agents` | `validated` |
| `computer-use-271f4fef0684` | computer-use | `agents` | `validated` |
| `computer-use-feff63c6fb91` | computer-use | `agents` | `validated` |
| `computer-use-hybrid-1c78ec73a9ec` | computer-use-hybrid | `agents` | `validated` |
| `configure` | configure | `agents` | `validated` |
| `configure-3dff06cfb258` | configure | `agents` | `validated` |
| `configure-46fe8c631e8a` | configure | `agents` | `validated` |
| `configure-7514e5fff516` | configure | `agents` | `validated` |
| `consolidate-187cbae35be0` | consolidate | `agents` | `validated` |
| `coordinate` | coordinate | `agents` | `validated` |
| `coordinate-6471ec76b6df` | coordinate | `agents` | `validated` |
| `create-issue-ce0804181eb5` | create-issue | `agents` | `validated` |
| `cua-driver` | cua-driver | `agents` | `validated` |
| `cua-driver-7b1eaa34384f` | cua-driver | `agents` | `validated` |
| `cursor-agent` | cursor-agent | `agents` | `validated` |
| `customize-0f2a7c9fa341` | customize | `agents` | `validated` |
| `dataviz-f24ddc4c3983` | dataviz | `agents` | `validated` |
| `design-md-01644a2deb41` | design-md | `agents` | `validated` |
| `discernment-nudge-a0ad59b2f906` | discernment-nudge | `agents` | `validated` |
| `dnr-hunt-8c76651be11d` | dnr-hunt | `agents` | `validated` |
| `doc-coauthoring-33d657a4b928` | doc-coauthoring | `agents` | `validated` |
| `docs-writer-9cbbe706b21a` | docs-writer | `agents` | `validated` |
| `docx-151931566599` | docx | `agents` | `validated` |
| `enhance-prompt-788b67689149` | enhance-prompt | `agents` | `validated` |
| `entra-agent-id` | entra-agent-id | `agents` | `validated` |
| `example-command-6f7cb693c605` | example-command | `agents` | `validated` |
| `example-skill` | example-skill | `agents` | `validated` |
| `example-skill-c3a7792c349b` | example-skill | `agents` | `validated` |
| `extension-creator` | extension-creator | `agents` | `validated` |
| `extension-creator-66c1811e60b5` | extension-creator | `agents` | `validated` |
| `figma-create-design-system-rules-93d99f947a37` | figma-create-design-system-rules | `agents` | `validated` |
| `figma-create-new-file-973965c47d66` | figma-create-new-file | `agents` | `validated` |
| `figma-generate-design-8ffa45fffaed` | figma-generate-design | `agents` | `validated` |
| `figma-generate-library-73856e5ee21f` | figma-generate-library | `agents` | `validated` |
| `figma-implement-design-60d991e7e60e` | figma-implement-design | `agents` | `validated` |
| `figma-use-0c628a30f098` | figma-use | `agents` | `validated` |
| `find-simplifications-5e2c5d8e5919` | find-simplifications | `agents` | `validated` |
| `frontend-design-63e2ec7aabc7` | frontend-design | `agents` | `validated` |
| `frontend-design-71646f79134b` | frontend-design | `agents` | `validated` |
| `frontend-design-dc9c9546f25f` | frontend-design | `agents` | `validated` |
| `gen-changelog-86b297bc0990` | gen-changelog | `agents` | `validated` |
| `gen-docs-75fd98254881` | gen-docs | `agents` | `validated` |
| `gen-docs-80604fc47847` | gen-docs | `agents` | `validated` |
| `glm-image-gen-0c27f900a760` | glm-image-gen | `agents` | `validated` |
| `glm-master-skill-56139f0753ce` | glm-master-skill | `agents` | `validated` |
| `glmocr-04855e033ec4` | glmocr | `agents` | `validated` |
| `glmocr-formula-00d9de1e958c` | glmocr-formula | `agents` | `validated` |
| `glmocr-handwriting-3f0b686e5737` | glmocr-handwriting | `agents` | `validated` |
| `glmocr-sdk-e4153fb95926` | glmocr-sdk | `agents` | `validated` |
| `glmocr-table-c236927221d4` | glmocr-table | `agents` | `validated` |
| `glmv-caption-c978de7c73b0` | glmv-caption | `agents` | `validated` |
| `glmv-doc-based-writing-422c639f4bf2` | glmv-doc-based-writing | `agents` | `validated` |
| `glmv-grounding-ff1d75861997` | glmv-grounding | `agents` | `validated` |
| `glmv-pdf-to-ppt-b0952f4d43e4` | glmv-pdf-to-ppt | `agents` | `validated` |
| `glmv-pdf-to-web-650feb0b935a` | glmv-pdf-to-web | `agents` | `validated` |
| `glmv-prd-to-app-c86b57963688` | glmv-prd-to-app | `agents` | `validated` |
| `glmv-prompt-gen-75832152ae4c` | glmv-prompt-gen | `agents` | `validated` |
| `glmv-resume-screen-8a857d41356c` | glmv-resume-screen | `agents` | `validated` |
| `glmv-stock-analyst-f25981aae1bb` | glmv-stock-analyst | `agents` | `validated` |
| `glmv-web-replication-ca12d07573bb` | glmv-web-replication | `agents` | `validated` |
| `handoff` | handoff | `agents` | `validated` |
| `hatch-pet-f33d3a3d7717` | hatch-pet | `agents` | `validated` |
| `image-generation-29868142b0ae` | image-generation | `agents` | `validated` |
| `imagegen-d2537fb95c8b` | imagegen | `agents` | `validated` |
| `imagegen-e5240d0425c4` | imagegen | `agents` | `validated` |
| `implement-spec` | implement-spec | `agents` | `validated` |
| `internal-comms-7154e824d3dc` | internal-comms | `agents` | `validated` |
| `k12-check-for-understanding-197b6faca414` | k12-check-for-understanding | `agents` | `validated` |
| `k12-lesson-differentiation-7b31f4ccadfb` | k12-lesson-differentiation | `agents` | `validated` |
| `k12-lesson-plan-creation-36735ac8a3ea` | k12-lesson-plan-creation | `agents` | `validated` |
| `k12-lesson-prep-650aca9329f5` | k12-lesson-prep | `agents` | `validated` |
| `karpathy-guidelines` | karpathy-guidelines | `agents` | `validated` |
| `kimi-cli-help` | kimi-cli-help | `agents` | `validated` |
| `kimi-datasource` | kimi-datasource | `agents` | `validated` |
| `kimi-datasource-267eecf76995` | kimi-datasource | `agents` | `validated` |
| `kimi-webbridge` | kimi-webbridge | `agents` | `validated` |
| `kimi-webbridge-9e705e7e3d72` | kimi-webbridge | `agents` | `validated` |
| `langsmith-fetch` | langsmith-fetch | `agents` | `validated` |
| `lark-minutes` | lark-minutes | `agents` | `validated` |
| `lark-note` | lark-note | `agents` | `validated` |
| `lark-vc` | lark-vc | `agents` | `validated` |
| `lark-vc-agent` | lark-vc-agent | `agents` | `validated` |
| `launch-your-agent-e0c1ae9b5c7b` | launch-your-agent | `agents` | `validated` |
| `linear` | linear | `agents` | `validated` |
| `linear-2a98b950c78a` | linear | `agents` | `validated` |
| `m5-onboard` | m5-onboard | `agents` | `validated` |
| `m5-onboard-e247b5024b1b` | m5-onboard | `agents` | `validated` |
| `math-olympiad` | math-olympiad | `agents` | `validated` |
| `math-olympiad-c2ecfb34b7c2` | math-olympiad | `agents` | `validated` |
| `mcp-integration` | MCP Integration | `agents` | `validated` |
| `mcp-integration-761095638e78` | MCP Integration | `agents` | `validated` |
| `mcp-integration-d6890b3e9efc` | mcp-integration | `agents` | `validated` |
| `memory-leak-debug-1ff2081a1598` | memory-leak-debug | `agents` | `validated` |
| `microsoft-foundry` | microsoft-foundry | `agents` | `validated` |
| `motion-doctrine` | motion-doctrine | `agents` | `validated` |
| `neon-f71ba2876456` | neon | `agents` | `validated` |
| `neon-postgres-7058ff189c19` | neon-postgres | `agents` | `validated` |
| `netlify-deploy-5a7b5a679e78` | netlify-deploy | `agents` | `validated` |
| `new-app-ce71a96e0d56` | new-app | `agents` | `validated` |
| `notion-knowledge-capture` | notion-knowledge-capture | `agents` | `validated` |
| `notion-knowledge-capture-6fdd132cb40b` | notion-knowledge-capture | `agents` | `validated` |
| `notion-meeting-intelligence` | notion-meeting-intelligence | `agents` | `validated` |
| `notion-meeting-intelligence-9b366c61d343` | notion-meeting-intelligence | `agents` | `validated` |
| `notion-research-documentation` | notion-research-documentation | `agents` | `validated` |
| `notion-research-documentation-b3855ef20ac2` | notion-research-documentation | `agents` | `validated` |
| `notion-spec-to-implementation` | notion-spec-to-implementation | `agents` | `validated` |
| `notion-spec-to-implementation-139258b983ba` | notion-spec-to-implementation | `agents` | `validated` |
| `openai-docs` | openai-docs | `agents` | `validated` |
| `openai-docs-6d97898c893c` | openai-docs | `agents` | `validated` |
| `openai-docs-c2dfd8eee3d5` | openai-docs | `agents` | `validated` |
| `orchestration` | orchestration | `agents` | `validated` |
| `oss-styles-9659ab1a1b24` | oss-styles | `agents` | `validated` |
| `output-skill` | full-output-enforcement | `agents` | `validated` |
| `patch-6f2ebbe05536` | patch | `agents` | `validated` |
| `paywalls` | paywalls | `agents` | `validated` |
| `pdf-e46ca24e0e11` | pdf | `agents` | `validated` |
| `pdf-ef55fda09455` | pdf | `agents` | `validated` |
| `playground` | playground | `agents` | `validated` |
| `playwright-41624bc98627` | playwright | `agents` | `validated` |
| `playwright-interactive-5a5f3aa545ff` | playwright-interactive | `agents` | `validated` |
| `plugin-creator` | plugin-creator | `agents` | `validated` |
| `plugin-creator-eb93e9e52215` | plugin-creator | `agents` | `validated` |
| `plugin-settings` | Plugin Settings | `agents` | `validated` |
| `plugin-settings-8cfc4e3adf66` | plugin-settings | `agents` | `validated` |
| `plugin-settings-fadc203c00a4` | Plugin Settings | `agents` | `validated` |
| `plugin-structure` | Plugin Structure | `agents` | `validated` |
| `plugin-structure-0235eabb7f0d` | plugin-structure | `agents` | `validated` |
| `plugin-structure-23ef12884cfc` | Plugin Structure | `agents` | `validated` |
| `pptx-4bbb03473754` | pptx | `agents` | `validated` |
| `pr-creator-b800a4131a92` | pr-creator | `agents` | `validated` |
| `pre-changelog-b21ad078fb95` | pre-changelog | `agents` | `validated` |
| `project-artifact-cbe7b90a0d63` | project-artifact | `agents` | `validated` |
| `project-management-skills` | project-management-skills | `agents` | `validated` |
| `pull-request-377607f28170` | pull-request | `agents` | `validated` |
| `qc-helper` | qc-helper | `agents` | `validated` |
| `qc-helper-c20cb37a9fd5` | qc-helper | `agents` | `validated` |
| `release-77de2d26a32a` | release | `agents` | `validated` |
| `remotion-6415a108c14b` | remotion | `agents` | `validated` |
| `render-deploy-a13110d7e55d` | render-deploy | `agents` | `validated` |
| `repo-hygiene-e3113dc6b52f` | repo-hygiene | `agents` | `validated` |
| `repo-intake-and-plan` | repo-intake-and-plan | `agents` | `validated` |
| `retro` | retro | `agents` | `validated` |
| `review-63c0c4fffd98` | review | `agents` | `validated` |
| `review-93a55e958b8d` | review | `agents` | `validated` |
| `review-agent` | review-agent | `agents` | `validated` |
| `review-agent-fd8e93cfdef6` | review-agent | `agents` | `validated` |
| `review-duplication-4de8fded5ef6` | review-duplication | `agents` | `validated` |
| `sample-plugin-31630210a4ca` | sample-plugin | `agents` | `validated` |
| `screenshot-49a491b21676` | screenshot | `agents` | `validated` |
| `security-best-practices-24f5297fd6b8` | security-best-practices | `agents` | `validated` |
| `security-ownership-map-ab9b113ab32f` | security-ownership-map | `agents` | `validated` |
| `security-threat-model-547b882e990e` | security-threat-model | `agents` | `validated` |
| `sentry-301c65d7aee2` | sentry | `agents` | `validated` |
| `session-report` | session-report | `agents` | `validated` |
| `session-report-7e0967fcfbb6` | session-report | `agents` | `validated` |
| `setup-matt-pocock-skills` | setup-matt-pocock-skills | `agents` | `validated` |
| `shadcn-ui-fadaa95a25ba` | shadcn-ui | `agents` | `validated` |
| `simplify-158bed44bb00` | simplify | `agents` | `validated` |
| `site-md-431d24f08216` | site-md | `agents` | `validated` |
| `skill-creator-089aded722a9` | skill-creator | `agents` | `validated` |
| `skill-creator-10726ebc2de0` | skill-creator | `agents` | `validated` |
| `skill-creator-920f617c2427` | skill-creator | `agents` | `validated` |
| `skill-creator-a67df168c529` | skill-creator | `agents` | `validated` |
| `skill-creator-e26a5bfbef3d` | skill-creator | `agents` | `validated` |
| `skill-installer-99ba4329b014` | skill-installer | `agents` | `validated` |
| `skill-installer-9d0f3c4d5bac` | skill-installer | `agents` | `validated` |
| `slack-gif-creator-78a0685feb19` | slack-gif-creator | `agents` | `validated` |
| `speech` | speech | `agents` | `validated` |
| `speech-55119c360924` | speech | `agents` | `validated` |
| `standard-agentic-commerce-engine` | standard-agentic-commerce-engine | `agents` | `validated` |
| `stitch-extract-design-md-51d5ce165ece` | stitch::extract-design-md | `agents` | `validated` |
| `stitch-generate-design-0e43c265889b` | stitch::generate-design | `agents` | `validated` |
| `stitch-manage-design-system-936227e56fc3` | stitch::manage-design-system | `agents` | `validated` |
| `stitch-upload-to-stitch-d2b5c5546889` | stitch::upload-to-stitch | `agents` | `validated` |
| `string-reviewer` | string-reviewer | `agents` | `validated` |
| `string-reviewer-85aa52a9210d` | string-reviewer | `agents` | `validated` |
| `structured-debugging-9f9f71272a65` | structured-debugging | `agents` | `validated` |
| `stuck` | stuck | `agents` | `validated` |
| `stuck-bd6477d2dddf` | stuck | `agents` | `validated` |
| `sub-skill-f9d7eaa726de` | sub-skill | `agents` | `validated` |
| `sync-changelog-73c56d395c1d` | sync-changelog | `agents` | `validated` |
| `synonyms` | synonyms | `agents` | `validated` |
| `synonyms-03d1405fe248` | synonyms | `agents` | `validated` |
| `synonyms-17c31271ba2f` | synonyms | `agents` | `validated` |
| `taste-design-a3498d9d76a2` | taste-design | `agents` | `validated` |
| `template` | template-skill | `agents` | `validated` |
| `template-skill-76036da7c5f9` | template-skill | `agents` | `validated` |
| `terminal-capture-f38dad6acc3d` | terminal-capture | `agents` | `validated` |
| `threat-model-b6179fdeb43b` | threat-model | `agents` | `validated` |
| `tools-b93efc150031` | tools | `agents` | `validated` |
| `transcribe` | transcribe | `agents` | `validated` |
| `transcribe-ce640b8d1790` | transcribe | `agents` | `validated` |
| `translate-docs-6ea3e7d80330` | translate-docs | `agents` | `validated` |
| `triage-426492d9be53` | triage | `agents` | `validated` |
| `triage-9efba8fdcc28` | triage | `agents` | `validated` |
| `turnstile-spin` | turnstile-spin | `agents` | `validated` |
| `update-v8-version-665008bddc26` | update-v8-version | `agents` | `validated` |
| `using-superpowers` | using-superpowers | `agents` | `validated` |
| `vercel-deploy-aa4a9f681bba` | vercel-deploy | `agents` | `validated` |
| `verify-97f14cbaa87d` | verify | `agents` | `validated` |
| `verify-pr-210e8a45b547` | verify-pr | `agents` | `validated` |
| `vuln-scan-5926b07a2ce6` | vuln-scan | `agents` | `validated` |
| `wait-what` | wait-what | `agents` | `validated` |
| `wayfinder` | wayfinder | `agents` | `validated` |
| `weixin-channel-setup-a2606f4ed15d` | weixin-channel-setup | `agents` | `validated` |
| `winui-app-561b90203176` | winui-app | `agents` | `validated` |
| `workflow-creator` | workflow-creator | `agents` | `validated` |
| `workflow-creator-484d924c026e` | workflow-creator | `agents` | `validated` |
| `worktree-status-1ab742186ce5` | worktree-status | `agents` | `validated` |
| `wrap-up-b705b8b7bed0` | wrap-up | `agents` | `validated` |
| `write-tui-30cbf4d9126c` | write-tui | `agents` | `validated` |
| `writing-hookify-rules-a8e23d95b1c9` | writing-hookify-rules | `agents` | `validated` |
| `writing-hookify-rules-c691f8e58784` | Writing Hookify Rules | `agents` | `validated` |
| `xlsx-6987e55d1860` | xlsx | `agents` | `validated` |
| `xlsx-df05bebcf47f` | xlsx | `agents` | `validated` |
| `yeet-92715c102a65` | yeet | `agents` | `validated` |
| `zvec-grep-install` | zvec-grep-install | `agents` | `validated` |
| `zvec-grep-install-ea19deca56fa` | zvec-grep-install | `agents` | `validated` |

## 4. Invariantes de Execução
1. **Contratos Zod Estritos:** Validação de entradas e saídas antes e após a execução.
2. **Isolamento de Efeitos:** Execução idempotente sem poluição do estado global.
3. **Resiliência e Fallback:** Circuit breaker configurado com teto de 3 retentativas.
