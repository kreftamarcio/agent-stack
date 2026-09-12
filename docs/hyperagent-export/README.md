# Hyperagent Export & Authentication Hub — Q1 Agent Stack

Este diretório centraliza os artefatos resgatados e extraídos do Hyperagent para o repositório `sheenabrantleybfl8f-png/ski`: threads conversacionais, personas de agentes autônomos, catálogo de skills e a suíte de scripts executáveis de autenticação via REST API do GitHub.

---

## 🔐 Suíte Canônica de Autenticação GitHub PAT (`scripts/github-pat/`)

Resgatada da skill `github-q1-agent-stack-pat`, esta suíte implementa um cliente REST autônomo, sem dependências externas (Node.js nativo >= 20), com travas de alvo estritas em código:

- **Trava de Alvo:** Opera exclusivamente em `sheenabrantleybfl8f-png/ski`. Qualquer outro alvo aborta com código de saída `2`.
- **Proteção de Branch:** Recusa escrita direta em `main`, `master` e na `default_branch` da API.
- **Fail-Closed de CI:** Recusa mensagens de commit contendo marcadores como `[skip ci]`, `[ci skip]`, `[no ci]`.
- **Prevenção de Escrita Cega:** Exige verificação prévia de SHA atual do arquivo antes de submeter PUT.
- **Segurança de Segredos:** Nunca imprime o token nem cabeçalhos em logs ou saídas de erro.

### Comandos Disponíveis no `package.json`
```bash
# 1. Provar acesso, ler branches, permissões e saldo de rate-limit
GITHUB_TOKEN="$(gh auth token)" npm run auth:github

# 2. Inspecionar informações estruturais do repositório
GITHUB_TOKEN="$(gh auth token)" npm run auth:github:info

# 3. Re-executar extração idempotente de artefatos
npm run extract:hyperagent
```

---

## 🤖 Agentes Extraídos (`docs/hyperagent-export/agents/`)

| Agente | Slug | Modelo Padrão | Skills Associadas | Destino |
|---|---|---|:---:|---|
| **Analista de Evidência Fail-Closed** | `analista-de-evidencia-fail-closed` | `opus-latest` | 2 | [`agents/analista-de-evidencia-fail-closed/`](./agents/analista-de-evidencia-fail-closed/) |
| **Engenheiro-Chefe de Skills** | `engenheiro-chefe-de-skills` | `opus-latest` | 4 | [`agents/engenheiro-chefe-de-skills/`](./agents/engenheiro-chefe-de-skills/) |
| **Repo Standards Engineer** | `repo-standards-engineer` | `opus-latest` | 1 | [`agents/repo-standards-engineer/`](./agents/repo-standards-engineer/) |

Cada diretório de agente contém:
1. `agent.json`: Configurações de modelo, UI, escopo de memória, integrações permitidas e metadados.
2. `system-prompt.md`: Prompt de sistema completo do agente.
3. `persona.md`: Definição da persona agêntica, regras operacionais e catálogo de skills vinculadas.

---

## 🛠️ Catálogo de Skills & Scripts Extraídos (`docs/hyperagent-export/skills/`)

Total: **7 Skills Únicas** e **18 Scripts Executáveis** extraídos diretamente do payload:

1. **`github-q1-agent-stack-pat`** (Autenticação API REST GitHub):
   - Local: [`skills/github-q1-agent-stack-pat/`](./skills/github-q1-agent-stack-pat/)
   - Scripts: `lib.mjs`, `verify-access.mjs`, `read.mjs`, `write.mjs`
   - Espelhado em: `scripts/github-pat/`
2. **`public-ats-job-board-apis`** (APIs de Vagas Públicas sem Auth):
   - Local: [`skills/public-ats-job-board-apis/`](./skills/public-ats-job-board-apis/)
   - Script: `fetch_ats_jobs.py` (Greenhouse, Lever, Ashby, Workable, etc.)
3. **`agent-skills-authoring-rules`** (Validação Canônica de SKILL.md):
   - Local: [`skills/agent-skills-authoring-rules/`](./skills/agent-skills-authoring-rules/)
   - Script: `validate_skill.py`
4. **`web-design-systems-wcag-cwv`** (Design Tokens, WCAG 2.2 e CWV Budgets):
   - Local: [`skills/web-design-systems-wcag-cwv/`](./skills/web-design-systems-wcag-cwv/)
   - Scripts: `contrast_check.py`, `validate_tokens.py`, `generate_lhci_config.py`
5. **`public-adoption-citation-metrics-apis`** (Métricas de Adoção npm/PyPI/arXiv):
   - Local: [`skills/public-adoption-citation-metrics-apis/`](./skills/public-adoption-citation-metrics-apis/)
   - Script: `adoption_metrics.py`
6. **`zero-downtime-database-migration`** (Migrações Zero-Downtime Expand & Contract):
   - Local: [`skills/zero-downtime-database-migration/`](./skills/zero-downtime-database-migration/)
   - Scripts: `backfill.py`, `parity_check.py`, `phase_gate.py`
7. **`clickup-super-agents-mcp-config`** (Configuração de Super Agents e Webhooks):
   - Local: [`skills/clickup-super-agents-mcp-config/`](./skills/clickup-super-agents-mcp-config/)
   - Scripts: `clickup-webhook-manage.py`, `clickup-webhook-create.py`, `clickup-webhook-delete.py`, `clickup-webhook-verify.py`, `clickup-gitlab-link.py`

---

## 🗄️ Histórico de Threads Salvas (`docs/hyperagent-export/threads/`)

## Thread 
- **Mensagens:** 28
- **Início:** "Do Antigravity IDE. Contexto: sheenabrantleybfl8f-png/ski, main em 30a5d9ace9730b7b691aced49b7bacff5a2abfb4. Me devolva ..."
- **Arquivos:** [](./threads/cmtrvzz7s0v3l08admd0i83jo.md) | [](./threads/cmtrvzz7s0v3l08admd0i83jo.json)

## Thread 
- **Mensagens:** 200
- **Início:** "Gere agora o arquivo .github/workflows/ci.yml completo do PR 0 (permissions read, concurrency, actions fixadas por SHA d..."
- **Arquivos:** [](./threads/cmtrkrf1w19qt07ad422jbwbg.md) | [](./threads/cmtrkrf1w19qt07ad422jbwbg.json)

## Thread 
- **Mensagens:** 200
- **Início:** "1. Depois que https://github.com/sheenabrantleybfl8f-png/ski carrega, o URL final é exatamente esse?: Sim, exatamente es..."
- **Arquivos:** [](./threads/cmtrj8pzc183k06ad8h39hr5p.md) | [](./threads/cmtrj8pzc183k06ad8h39hr5p.json)

## Thread 
- **Mensagens:** 190
- **Início:** "conecte ao gitlab..."
- **Arquivos:** [](./threads/cmtrimmp918h307ad5imsgjil.md) | [](./threads/cmtrimmp918h307ad5imsgjil.json)

## Thread 
- **Mensagens:** 200
- **Início:** "prossiga com as melhorias em todos os repositórios do https://github.com/sheenabrantleybfl8f-png apague ou deixe privado os reposit..."
- **Arquivos:** [](./threads/cmt3tg65k02on07ad1k2zb67q.md) | [](./threads/cmt3tg65k02on07ad1k2zb67q.json)

## Thread 
- **Mensagens:** 200
- **Início:** "por favor não alucine..."
- **Arquivos:** [](./threads/cmt3rbmq301o506ad6esbfwab.md) | [](./threads/cmt3rbmq301o506ad6esbfwab.json)

## Thread 
- **Mensagens:** 16
- **Início:** "ache para mim os códigos ativos do hyperagent para pay as you go que está dando 500 a 1000 dólares para cadastrar o cart..."
- **Arquivos:** [](./threads/cmt3p5xcc00sg06ademd35fji.md) | [](./threads/cmt3p5xcc00sg06ademd35fji.json)
