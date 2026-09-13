# 🦊 Guia Operacional — Q1 Agent Stack no GitLab Startup

Este documento estabelece o protocolo de execução, integração de APIs e configuração de pipelines do **Q1 Agent Stack** no **GitLab**, aproveitando 100% dos créditos aprovados do programa **GitLab for Startups**.

---

## 1. Repositório Oficial e Estrutura de Remotes

O repositório principal agora tem o GitLab como **origem canônica (`origin`)**:
- **Repositório GitLab Principal:** `git@gitlab.com:q1570030/q1-agent-stack.git`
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

## 2. Configuração de Credenciais & APIs no GitLab CI/CD

Para que os jobs de CI/CD, benchmarks automatizados e scrapers de SaaS executem utilizando os créditos de compute do GitLab, configure as seguintes variáveis em:
👉 **GitLab > Seu Projeto (`q1570030/q1-agent-stack`) > Settings > CI/CD > Variables**

| Nome da Variável | Tipo | Mascarada (Masked) | Descrição |
| :--- | :--- | :--- | :--- |
| `FIRECRAWL_API_KEYS` | Variável | Sim | Pool de chaves separadas por vírgula para failover do Firecrawl v2 |
| `FIRECRAWL_API_KEY_3` | Variável | Sim | Chave primária da conta autenticada Firecrawl |
| `E2B_API_KEYS` | Variável | Sim | Pool de chaves E2B para microVMs Firecracker sandbox |
| `E2B_API_KEY` | Variável | Sim | Chave primária E2B |
| `CLICKUP_API_TOKEN` | Variável | Sim | Token pessoal da API do ClickUp para sincronização de tarefas |
| `GITLAB_TOKEN` | Variável | Sim | Personal Access Token do GitLab para automações de MR e CI |
| `GITHUB_TOKEN` | Variável | Sim | Personal Access Token do GitHub para descoberta de repositórios |
| `SERPER_API_KEY` | Variável | Sim | Chave Serper para buscas no Google |
| `TAVILY_API_KEY` | Variável | Sim | Chave Tavily AI Search |
| `CLOUDFLARE_API_TOKEN`| Variável | Sim | Token Cloudflare para deploy de Workers e D1 |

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
    C1[npm test - 427 testes]
    C2[MasterMcpGateway Tests]
    C3[GlobalSaaSSkillScraper Tests]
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

| Ação | Localmente (Seu Ambiente) | No GitLab CI/CD |
| :--- | :--- | :--- |
| **Verificação Completa** | `npm run verify` | Executado no job `gate_and_types` |
| **Testes Gerais** | `npm test` | Executado no job `test_suite` |
| **Testes MCP Gateway** | `npx tsx --test src/mcp/master-mcp-gateway.test.ts` | Executado no job `test_suite` |
| **Scraper de SaaS Globais** | `npx tsx --test src/scraper/global-saas-skill-scraper.test.ts` | Executado no job `test_suite` |
| **Benchmark dos Agentes** | `npx tsx scripts/run-global-agent-benchmark.ts` | Acionável via botão manual ou Cron no GitLab |
