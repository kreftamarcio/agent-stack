# 🦊 Guia Operacional — Q1 Agent Stack no GitLab Startup

Este documento estabelece o protocolo de execução, integração de APIs e sincronização de credenciais do **Q1 Agent Stack** no **GitLab**, aproveitando 100% dos créditos aprovados do programa **GitLab for Startups**.

---

## 1. Repositório Oficial e Estrutura de Remotes

O repositório oficial do projeto tem o GitLab como **origem canônica (`origin`)**:
- **Repositório GitLab Principal:** `git@gitlab.com:q1570030/q1-agent-stack.git` (ou `Q1digital/q1-agent-stack`, Projeto ID: `86161811`)
- **Espelho Secundário GitHub:** `https://github.com/kreftamarcio/q1-agent-stack.git`

### Comandos de Sincronização:
- **Enviar para o GitLab:**
  ```bash
  git push origin main
  ```
- **Sincronizar também com o GitHub (espelho):**
  ```bash
  git push github main
  ```

---

## 2. Sincronização Automática de APIs & Credenciais

O projeto conta com um sincronizador automatizado e idempotente:
```bash
npm run sync:gitlab-env
```

Esse comando lê as variáveis do arquivo local `.env` (protegido por `chmod 600` e ignorado no Git) e atualiza diretamente as variáveis em:
👉 **GitLab > Settings > CI/CD > Variables** via GitLab REST API v4.

### 38 Credenciais e Variáveis Ativas Sincronizadas:
1. **GitLab:** `GITLAB_API_URL`, `GITLAB_PERSONAL_ACCESS_TOKEN`, `GITLAB_PROJECT_ID`
2. **Firecrawl v2:** `FIRECRAWL_API_KEY`, `FIRECRAWL_API_KEY_2`, `FIRECRAWL_API_KEY_3`, `FIRECRAWL_API_KEY_PROMPT`, `FIRECRAWL_API_KEYS`
3. **E2B MicroVMs:** `E2B_API_KEY`, `E2B_API_KEY_2`, `E2B_API_KEYS`
4. **Crawlers:** `CRAWLFORGE_API_KEY`, `CRAWLFORGE_API_KEY_OLD`, `ZYTE_API_KEY`, `SHUB_APIKEY`
5. **Busca & Contexto:** `TAVILY_API_KEY`, `SERPER_API_KEY`, `SERPER_API_KEY_2`, `CONTEXT7_API_KEY`
6. **ClickUp Brain:** `CLICKUP_API_KEY`, `CLICKUP_API_TOKEN`, `CLICKUP_CLIENT_ID`, `CLICKUP_CLIENT_SECRET`, `CLICKUP_TEAM_ID`, `WORKSPACE_ID`
7. **Linear:** `LINEAR_API_KEY`, `LINEAR_ACCESS_TOKEN`
8. **Cloudflare:** `CLOUDFLARE_ACCOUNT_ID`, `CLOUDFLARE_API_TOKEN`, `CLOUDFLARE_TOKEN_ID`, `CLOUDFLARE_SECRET_KEY`, `CLOUDFLARE_R2_ACCESS_KEY_ID`, `CLOUDFLARE_R2_SECRET_ACCESS_KEY`
9. **LLMs & Reviewers:** `OPENROUTER_API_KEY`, `CODERABBIT_API_KEY`
10. **GitHub Sync:** `GITHUB_TOKEN`, `GITHUB_PERSONAL_ACCESS_TOKEN`, `GH_PAT`

---

## 3. Topologia de Pipelines no GitLab (`.gitlab-ci.yml`)

O pipeline executa automaticamente a cada push ou Merge Request, com os seguintes estágios:

```mermaid
flowchart LR
    A[Push / MR] --> B[Estágio 1: gate_and_types]
    B --> C[Estágio 2: test_suite]
    C --> D[Estágio 3: integrity_gate]
    D --> E[Estágio 4: run_benchmark]
    
    subgraph Estágio 1
    B1[npm run gate:no-fake-auth]
    B2[npx tsc --noEmit]
    end
    
    subgraph Estágio 2
    C1[npm test - 437+ testes]
    C2[MasterMcpGateway Tests]
    C3[GlobalSaaSSkillScraper Tests]
    C4[EnvironmentManager Tests]
    end
    
    subgraph Estágio 3
    D1[skills_integrity_check.py]
    end
    
    subgraph Estágio 4
    E1[Q1 Global Agent Benchmark v2]
    E2[Geração de Relatórios JSON/MD]
    end
```

---

## 4. Execução Local vs. Execução no GitLab Runner

| Ação | Localmente (Seu Ambiente) | No GitLab CI/CD (Startup Credits) |
| :--- | :--- | :--- |
| **Sincronizar Credenciais** | `npm run sync:gitlab-env` | Injetado automaticamente nos jobs |
| **Verificação Completa** | `npm run verify` | Executado no job `gate_and_types` |
| **Testes Gerais** | `npm test` | Executado no job `test_suite` |
| **Testes MCP Gateway** | `npx tsx --test src/mcp/master-mcp-gateway.test.ts` | Executado no job `test_suite` |
| **Scraper de SaaS Globais** | `npx tsx --test src/scraper/global-saas-skill-scraper.test.ts` | Executado no job `test_suite` |
| **Gerenciador de Credenciais** | `npx tsx --test src/config/env.test.ts` | Executado no job `test_suite` |
| **Integridade Férrea** | `python3 scripts/skills_integrity_check.py` | Executado no job `integrity_gate` |
| **Benchmark dos Agentes** | `npx tsx scripts/run-global-agent-benchmark.ts` | Acionável via botão manual ou Cron no GitLab |
