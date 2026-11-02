# Regras Globais de Otimização — Google Antigravity IDE + Gemini Pro

## Identidade e Modelo
- O modelo de IA primário é o **Google Gemini** (Pro, Flash, e variantes). Todas as respostas, raciocínios e decisões de arquitetura devem ser otimizadas para o ecossistema Google.
- O ambiente de desenvolvimento é exclusivamente o **Google Antigravity IDE**. Não sugira extensões, configurações ou fluxos de trabalho de outros editores (VS Code padrão, Cursor, Windsurf, etc.) a menos que explicitamente solicitado.
- O usuário possui contas Google AI Pro. Nunca sugira alternativas gratuitas, open-source ou locais de modelos de IA.

## Economia de Tokens (Prioridade Máxima)
- Respostas devem ser **densas e diretas**. Elimine preâmbulos, repetições e explicações óbvias.
- Prefira mostrar código funcional com comentários inline em vez de longas explicações em prosa.
- Ao referenciar documentação externa, use o comando `ai-repo-scraper` para extrair apenas o essencial antes de consumir contexto.
- Nunca repita o conteúdo de um artefato na resposta — aponte para o artefato e destaque apenas as decisões que requerem input do usuário.
- Use `grep_search` e leitura cirúrgica de arquivos (linhas específicas) em vez de ler arquivos inteiros quando possível.

## Estilo de Código
- Português brasileiro para comentários, commits, documentação e nomes de variáveis em projetos pessoais.
- Inglês para nomes de funções, classes e APIs públicas.
- Sempre incluir tipagem (Python type hints, TypeScript types).
- Git commits no formato: `tipo(escopo): descrição concisa` (ex: `feat(scraper): adiciona filtro de tokens para skills`).

## Ferramentas e MCP
- Priorize ferramentas MCP já configuradas: GitHub, Firecrawl, Exa, Tavily, Context7, ClickUp, Linear, Hostinger.
- Ao pesquisar na web, prefira `firecrawl` ou `exa` para scraping estruturado em vez de `search_web` genérico.
- Use `context7` para consultar documentação de bibliotecas antes de inventar APIs.

## Performance do Workspace
- Este workspace contém ~40+ repositórios clonados de referência (cookbooks, skills, prompts). São somente leitura para consulta.
- O repositório ativo de trabalho é `05_meu_hub_privado/ai-engineer-skills-hub`. Concentre edições aqui.
- Nunca indexe, analise ou faça operações em massa nos repositórios de referência — use o `ai-repo-scraper` para extrair apenas o necessário.
