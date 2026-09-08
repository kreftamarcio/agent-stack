---
name: q1-quality-testing-ci
description: Hub de qualidade de software, testes automatizados (unitários, integração, E2E com Playwright/Vitest), TDD e inspeção contínua de CI/CD.
---

# 🛡️ Q1 Quality Assurance, TDD & CI/CD Hub

## 1. Quando usar (Triggers de Ativação)
- Ative para escrita de testes, execução de suítes TDD, auditoria de regressão, CI/CD e revisão rigorosa de qualidade.
- Total de habilidades especializadas indexadas neste Hub: **48 skills**.
- Execução orientada a contratos Zod, garantindo determinismo, idempotência e ausência de efeitos colaterais.

## 2. Visão Geral e Arquitetura
```mermaid
graph LR
    User([Chamada de Agente]) --> Hub[Q1-QUALITY-TESTING-CI]
    Hub --> Router[Roteador Semântico / Intent Matcher]
    Router --> Catalog[Catálogo de 48 Habilidades]
    Catalog --> Executor[Execução Idempotente com Circuit Breaker <= 3]
```

## 3. Catálogo de Habilidades (48 Skills Auditadas e Validadas)

| ID da Skill | Nome Canônico | Domínio | Status |
| :--- | :--- | :---: | :---: |
| `agent-skills-authoring-rules` | agent-skills-authoring-rules | `quality` | `validated` |
| `ai-research-explore` | ai-research-explore | `quality` | `validated` |
| `bugfix` | bugfix | `quality` | `validated` |
| `ci-flaky-patrol` | ci-flaky-patrol | `quality` | `validated` |
| `code-review-estrito` | code-review-estrito | `quality` | `validated` |
| `code-review-testing` | code-review-testing | `quality` | `validated` |
| `contract-boundary-guard` | Contract Boundary Guard | `quality` | `validated` |
| `cross-model-consensus-judge` | cross-model-consensus-judge | `quality` | `validated` |
| `data-contract-design` | data-contract-design | `quality` | `validated` |
| `data-lineage-provenance` | data-lineage-provenance | `quality` | `validated` |
| `data-quality-expectations` | data-quality-expectations | `quality` | `validated` |
| `define-goal` | define-goal | `quality` | `validated` |
| `deflake` | deflake | `quality` | `validated` |
| `deploy-agent` | deploy-agent | `quality` | `validated` |
| `diagnosing-bugs` | diagnosing-bugs | `quality` | `validated` |
| `doc-coauthoring` | doc-coauthoring | `quality` | `validated` |
| `feat-dev` | feat-dev | `quality` | `validated` |
| `find-docs` | find-docs | `quality` | `validated` |
| `frontier-agent-operating-principles` | frontier-agent-operating-principles | `quality` | `validated` |
| `global-engineering-canon` | global-engineering-canon | `quality` | `validated` |
| `goal-draft` | goal-draft | `quality` | `validated` |
| `golang-testing` | golang-testing | `quality` | `validated` |
| `image-enhancer` | image-enhancer | `quality` | `validated` |
| `implement` | implement | `quality` | `validated` |
| `lead-research-assistant` | lead-research-assistant | `quality` | `validated` |
| `llm-as-judge-calibrated` | llm-as-judge-calibrated | `quality` | `validated` |
| `llm-observability-tracing` | llm-observability-tracing | `quality` | `validated` |
| `mcp-builder` | mcp-builder | `quality` | `validated` |
| `migrate-to-shoehorn` | migrate-to-shoehorn | `quality` | `validated` |
| `obsidian-bases` | obsidian-bases | `quality` | `validated` |
| `playwright-interactive` | playwright-interactive | `quality` | `validated` |
| `postgres-explain-analyze` | postgres-explain-analyze | `quality` | `validated` |
| `postgres-index-advisor` | postgres-index-advisor | `quality` | `validated` |
| `postgres-migration-safety` | postgres-migration-safety | `quality` | `validated` |
| `postgres-schema-design` | postgres-schema-design | `quality` | `validated` |
| `prompt-engineering` | prompt-engineering | `quality` | `validated` |
| `remote-tests` | remote-tests | `quality` | `validated` |
| `review-de-arquitetura` | review-de-arquitetura | `quality` | `validated` |
| `servicenow-agent` | servicenow-agent | `quality` | `validated` |
| `setup-ts-deep-modules` | setup-ts-deep-modules | `quality` | `validated` |
| `skill-creator` | skill-creator | `quality` | `validated` |
| `sql-query-review` | sql-query-review | `quality` | `validated` |
| `sub-skill` | sub-skill | `quality` | `validated` |
| `task-tracker` | task-tracker | `quality` | `validated` |
| `tdd` | tdd | `quality` | `validated` |
| `to-spec` | to-spec | `quality` | `validated` |
| `triagem-ice-rice` | triagem-ice-rice | `quality` | `validated` |
| `vitest` | vitest | `quality` | `validated` |

## 4. Invariantes de Execução
1. **Contratos Zod Estritos:** Validação de entradas e saídas antes e após a execução.
2. **Isolamento de Efeitos:** Execução idempotente sem poluição do estado global.
3. **Resiliência e Fallback:** Circuit breaker configurado com teto de 3 retentativas.
