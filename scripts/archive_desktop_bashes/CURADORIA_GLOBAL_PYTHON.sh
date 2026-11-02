#!/usr/bin/env bash
# ==============================================================================
# 🚀 RASPAGEM & CURADORIA GLOBAL DO ECOSSISTEMA PYTHON (ESTADO DA ARTE 2026)
# Workstation: doido | Suíte Soberana de Engenharia de IA & Python
# ==============================================================================

set -euo pipefail

# Detecção de execução via GUI (duplo-clique) vs CLI (terminal interativo)
IS_GUI_LAUNCH=false
if [ ! -t 0 ] || [ ! -t 1 ]; then
    if [ -n "${DISPLAY:-}" ]; then
        IS_GUI_LAUNCH=true
        if command -v gnome-terminal >/dev/null 2>&1; then
            exec gnome-terminal --geometry=120x35 -- bash -c "\"$0\" --gui; echo; read -rp 'Pressione [ENTER] para fechar...' _; exit 0"
        elif command -v xfce4-terminal >/dev/null 2>&1; then
            exec xfce4-terminal --title="🪐 RASPAGEM & CURADORIA GLOBAL PYTHON" --geometry=120x35 --hold -e "bash \"$0\" --gui"
        elif command -v x-terminal-emulator >/dev/null 2>&1; then
            exec x-terminal-emulator -e "bash -c '\"$0\" --gui; echo; read -rp \"Pressione [ENTER] para fechar...\" _; exit 0'"
        fi
    fi
fi

if [[ "${1:-}" == "--gui" ]]; then
    IS_GUI_LAUNCH=true
fi

OUTPUT_DIR="$HOME/python_global_hub"
TIMESTAMP=$(date +"%Y%m%d_%H%M%S")
RAW_DATA_FILE="$OUTPUT_DIR/raw_awesome_python_$TIMESTAMP.md"
RANKING_FILE="$OUTPUT_DIR/top_github_ranking_$TIMESTAMP.md"
SUMMARY_FILE="$OUTPUT_DIR/top_tier_python_ecosystem.txt"

echo -e "\033[1;36m╔══════════════════════════════════════════════════════════════════════════════╗\033[0m"
echo -e "\033[1;36m║   🚀 RASPAGEM & CURADORIA GLOBAL DO ECOSSISTEMA PYTHON (ESTADO DA ARTE 2026) ║\033[0m"
echo -e "\033[1;36m╚══════════════════════════════════════════════════════════════════════════════╝\033[0m"
echo ""

echo -e "\033[1;34m=== [1/5] Preparando workspace em: $OUTPUT_DIR ===\033[0m"
mkdir -p "$OUTPUT_DIR"

# Dependências básicas
for cmd in curl jq sed awk grep; do
  if ! command -v "$cmd" &> /dev/null; then
    echo "Aviso: '$cmd' não está instalado."
  fi
done

echo -e "\033[1;34m=== [2/5] Raspando repositórios globais de referência do GitHub ===\033[0m"

# 1. Awesome Python (Referência mundial de bibliotecas curadas)
echo "-> Extraindo dados do repositório vinta/awesome-python..."
curl -sL "https://raw.githubusercontent.com/vinta/awesome-python/master/README.md" -o "$RAW_DATA_FILE"

# 2. Ranking Global dos repositórios Python com maior volume de estrelas/adoção
echo "-> Extraindo ranking de estrelas globais do Github-Ranking..."
curl -sL "https://raw.githubusercontent.com/EvanLi/Github-Ranking/master/Top100/Python.md" -o "$RANKING_FILE"

echo -e "\033[1;34m=== [3/5] Processando e catalogando as melhores bibliotecas do mundo ===\033[0m"

# Extração de pacotes e links categorizados do Awesome Python (aceita '-' e '*')
(grep -E '^[-*] \[.*\]\(http.*\)' "$RAW_DATA_FILE" || true) | head -n 150 > "$OUTPUT_DIR/extracted_libraries.txt"

# Consolidação da lista de topo por domínio de aplicação
cat << 'INNER_EOF' > "$SUMMARY_FILE"
# ==============================================================================
# ECOSSISTEMA GLOBAL PYTHON: PADRÕES DA INDÚSTRIA & FERRAMENTAL MODERNO (2026)
# ==============================================================================

[1] CORE TOOLING & RUNTIMES ULTRARRÁPIDOS
- uv (Astral)          : Gerenciador de pacotes e resolver em Rust (substituto de pip/poetry)
- ruff (Astral)        : Linter e code formatter ultrarrápido em Rust (substituto de flake8/black)
- pydantic             : Validação de tipos e parsing de dados estruturados
- orjson / ujson       : Serializadores JSON de altíssima performance em C/Rust
- tenacity             : Resiliência, decorators de retry e fallback para integrações

[2] APIS, SERVIDORES ASSÍNCRONOS & WEB
- fastapi              : Framework async de alta performance para APIs REST e OpenAPI
- httpx / aiohttp      : Clientes HTTP modernos com suporte full async/await e HTTP/2
- litestar             : Framework web assíncrono escalável e focado em tipagem estrita
- starlette / uvicorn  : Engine ASGI base e servidor de produção
- celery / dramatiq    : Fila distribuída de tarefas em background

[3] IA AGÊNTICA, ORQUESTRAÇÃO & LLM STACK
- langgraph / langchain: Grafos de agentes de IA stateful com loops e MCP
- llama-index          : Orquestração e pipeline de RAG avançado com vector stores
- transformers (HF)    : Biblioteca universal de modelos de NLP, visão e multimodais
- vllm                 : Engine de inferência e throughput extremo para modelos locais
- instructor           : Extração determinística de saídas tipadas de LLMs com Pydantic
- chromadb / qdrant-cl : Motores de armazenamento e busca vetorial

[4] SCRAPING AVANÇADO, CRAWLING & EXTRAÇÃO
- playwright (python)  : Automação e scraping de navegadores headless resistentes a blockers
- crawl4ai             : Crawler de código aberto especializado em preparar páginas para LLMs
- parsel / beautifulsoup4: Parsers eficientes de seletores CSS e XPath
- scrapy               : Framework robusto para crawling massivo e pipelines de dados
- selectolax           : Parser HTML em C (Modest engine) até 20x mais rápido que BS4

[5] BIG DATA, DATA SCIENCE & BANCOS VETORIAIS / ANALÍTICOS
- polars               : DataFrames multi-threaded e query engine em Rust (10x-100x vs pandas)
- duckdb               : Banco analítico OLAP colunar in-process embutido
- numpy / scipy        : Fundamentos matemáticos e vetoriais de baixo nível
- sqlalchemy (v2 async): ORM e toolkit SQL assíncrono padrão enterprise
INNER_EOF

echo -e "\033[1;34m=== [4/5] Gerando requirements.txt unificado ===\033[0m"

cat << 'INNER_EOF' > "$OUTPUT_DIR/requirements_global_top.txt"
# Tooling & Performance
ruff
pydantic>=2.7.0
orjson
tenacity
loguru
rich

# Web & Conexões Async
fastapi>=0.110.0
uvicorn[standard]
httpx[http2]
aiohttp
websockets

# LLM & IA
transformers
langgraph
langchain-core
llama-index
instructor
qdrant-client
sentence-transformers

# Scraping & Extração
crawl4ai
playwright
selectolax
beautifulsoup4

# Dados & Analytics
polars>=1.0.0
duckdb
sqlalchemy>=2.0.0
asyncpg
INNER_EOF

echo -e "\033[1;34m=== [5/5] Sincronizando com o Hub Soberano & UV Workspace ===\033[0m"
HUB_DIR="/home/doido/05_meu_hub_privado/ai-engineer-skills-hub"
if [[ -d "$HUB_DIR" ]]; then
    cp -f "$SUMMARY_FILE" "$HUB_DIR/ECOSSISTEMA_GLOBAL_PYTHON_TOP_TIER.md" || true
    cp -f "$OUTPUT_DIR/requirements_global_top.txt" "$HUB_DIR/requirements_global_top.txt" || true
    echo "✓ Sincronizado com o Hub Privado: $HUB_DIR"
fi

echo ""
echo -e "\033[1;32m╔══════════════════════════════════════════════════════════════════════════════╗\033[0m"
echo -e "\033[1;32m║               🏆 CURADORIA GLOBAL CONCLUÍDA COM SUCESSO!                     ║\033[0m"
echo -e "\033[1;32m╚══════════════════════════════════════════════════════════════════════════════╝\033[0m"
echo ""
echo "Arquivos gerados em: $OUTPUT_DIR"
echo "  - $SUMMARY_FILE"
echo "  - $OUTPUT_DIR/requirements_global_top.txt"
echo "  - $RAW_DATA_FILE"
echo "  - $RANKING_FILE"
echo "  - $OUTPUT_DIR/extracted_libraries.txt"
echo ""
echo -e "\033[1;33mDica de Instalação Rápida no Terminal:\033[0m"
echo "  uv pip install -r $OUTPUT_DIR/requirements_global_top.txt"
echo ""

# Se executado diretamente pelo terminal interativo, retorna limpo imediatamente sem prender buffer
exit 0
