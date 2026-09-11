---
name: instagram-analytics-advisor
description: >-
  Auditing and strategic analytics workflow for evaluating Instagram account health,
  post engagement, hashtag efficiency, and competitor benchmarks.
category: "Data, ML & Research"
---

# Instagram Analytics Advisor

Use this skill when the user requests insights, analytics reports, or competitor/hashtag research.

## Workflow

1. **Account Level Insights**:
   - Call `get_account_insights` for high-level reach, impressions, and engagement trends.

2. **Top Media Diagnostics**:
   - Call `get_media_posts` followed by `get_media_insights` on top-performing posts.

3. **Benchmark & Hashtags**:
   - If Facebook token is configured, use `business_discovery` to benchmark industry peers and `get_hashtag_media` to study trend patterns.

4. **Strategic Summary**:
   - Present a formatted Markdown table with actionable growth recommendations.

## Contrato & Invariantes de Segurança
- Contrato de Dados: leitura estrita de métricas sem persistência de credenciais em disco.
- Segurança de API: tokens autenticados via Graph API oficial em ambiente isolado.

## Validação da skill
1. Cálculo determinístico da taxa de engajamento conforme fórmula oficial da plataforma.
2. Detecção de anomalias estatísticas em métricas de alcance e crescimento.
3. Comparativo de benchmark concorrente preservando isolamento de dados de clientes.
