# 🌐 Q1 Agent Stack — Catálogo Global de MCPs, APIs e Plataformas SaaS

O **Q1 Agent Stack** conta com um ecossistema completo de ferramentas unificadas sob o **Model Context Protocol (MCP)**, motores de scraping multi-cloud de alta performance e conectores tipados para mais de **38 plataformas SaaS globais**.

---

## 1. Servidores Model Context Protocol (MCP) Ativos

O acervo contém **482 ferramentas catalogadas** com especificações JSON Schema completas em [`mcp-catalog/`](file:///home/marcio/.gemini/antigravity-ide/scratch/q1-agent-stack/mcp-catalog):

| Servidor MCP | Qtd. Ferramentas | Descrição e Funcionalidades Principais |
| :--- | :--- | :--- |
| **`clickup`** | **53** | Gestão de tarefas, listas, pastas, canais de chat, documentos, time tracking e comentários. |
| **`clickup-local-readonly`** | **18** | Health checks locais, cruzamento de tarefas com ClickUp Brain e sumarização de sprints. |
| **`cloudflare`** | **90** | Workers, D1 SQLite, KV, R2 Storage, Queues, Workflows, Durable Objects e AI inference. |
| **`context7`** | **2** | Resolução semântica de IDs de bibliotecas e busca em documentações primárias atualizadas. |
| **`crawlforge`** | **29** | Web scraping com anti-bloqueio, deep research, extração estruturada e geração de LLMs.txt. |
| **`firecrawl`** | **4** | Scraping e busca profunda via Firecrawl v1. |
| **`firecrawl-mcp`** | **26** | Suíte v2 completa: `crawl`, `scrape`, `map`, `search`, `developer search`, `papers search` e monitoramento. |
| **`gemini-api-docs`** | **2** | Busca e extração de documentação oficial da Google Gemini API e Gemma SDKs. |
| **`github`** | **16** | Gestão de repositórios, branches, commits, pull requests, issues e busca de código. |
| **`gitlab`** | **74** | Pipelines CI/CD, merge requests, aprovações, branch protection, issues e catálogo de componentes. |
| **`hyperagent`** | **8** | Orquestração de threads multi-agente, upload de anexos e gestão de aprovações. |
| **`linear`** | **150+** | Gestão ágil de engenharia de produto, ciclos, roadmaps, issues e sincronização em tempo real. |
| **`tavily`** | **10** | Motor de busca factual e QnA otimizado para agentes autônomos. |

---

## 2. Plataformas SaaS Globais Catalogadas (`GLOBAL_SAAS_PLATFORMS`)

Mais de **38 plataformas SaaS líderes mundiais** com modelos canônicos em [`src/scraper/global-saas-skill-scraper.ts`](file:///home/marcio/.gemini/antigravity-ide/scratch/q1-agent-stack/src/scraper/global-saas-skill-scraper.ts):

- **CRM & Revenue Ops:** Salesforce, HubSpot, Close, Pipedrive, Apollo.io, Gong.io.
- **Fintech, Billing & Payments:** Stripe, Lemon Squeezy, Paddle, Chargebee, Brex, Ramp.
- **Customer Support & Omnichannel:** Zendesk, Intercom, Freshdesk, Front, Gorgias.
- **Productivity & Workspaces:** ClickUp, Notion, Slack, Linear, Jira, Asana, Coda.
- **Data, Analytics & Observability:** PostHog, Mixpanel, Segment, Amplitude, Datadog, Snowflake.
- **DevOps, Cloud & BaaS:** Cloudflare, Vercel, Supabase, Neon, GitHub, GitLab.
- **E-commerce & Marketing Automation:** Shopify, Klaviyo, Mailchimp, ActiveCampaign.

---

## 3. Motores de Scraping e Sandbox de Execução

1. **Firecrawl v2 Engine:** Bypass de Cloudflare/hCaptcha com pool multi-chave (`FIRECRAWL_API_KEYS`).
2. **E2B MicroVM Engine:** Execução isolada em microVMs Firecracker com IP limpo e rotação de chaves.
3. **CrawlForge & Zyte Engines:** Resolução de proxies residenciais e extração em profundidade.
4. **MasterMcpGateway:** Roteador e despachante programático em TypeScript (`src/mcp/master-mcp-gateway.ts`).
