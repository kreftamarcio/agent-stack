# Extracted Agent Skills Catalog

Catálogo completo com todas as **8,351 skills** extraídas do bundle oficial de Agent Skills (`skillscraper`), em total conformidade com o padrão aberto [agentskills.io](https://agentskills.io/specification).

## Estrutura de Diretórios

- **`official/`**: Contém as **279 skills oficiais** de IA (Anthropic, OpenAI, Google Gemini, Microsoft, Alibaba Qwen, Moonshot Kimi, etc.) com o código upstream e instruções completas.
- **`top500/`**: Top 500 skills com as maiores pontuações globais (score 0–100) baseadas em proveniência, popularidade, manutenção, riqueza e conformidade.
- **`by_category/`**: Atalhos organizados pelas 10 categorias temáticas principais.
- **`by_company/`**: Organização por desenvolvedora / organização criadora.
- **`by_tier/`**: Divisão estrita por tier de procedência (`official`, `registry`, `community`, `aggregator`).
- **`all_skills/`**: Repositório primário com todas as 8,351 skills sem colisões de nomes (`<rank>_<id>_<slug>`).
- **`skills.json`**: Base de dados JSON completa descompactada (8,351 registros).
- **`manifest.json`**: Metadados globais, estatísticas e resumo de integridade.

## Como Usar

Cada skill possui:
1. `SKILL.md`: Arquivo de especificação contendo cabeçalho YAML padronizado (frontmatter) com metadados e instruções detalhadas de invocação para agentes autônomos.
2. `metadata.json`: Dados brutos estruturados com score detalhado, métricas de validação e links do repositório upstream.
