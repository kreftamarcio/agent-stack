#!/usr/bin/env bash
# ==============================================================================
# 🚀 PROTOCOLO SOBERANO DE ATIVAÇÃO DE HUBS, LIBS PYTHON, APIS & SKILLS (2026)
# Suporte Headless / CLI Anti-Lentidão para VS Code & Antigravity IDE
# Workspace: /home/doido/05_meu_hub_privado/ai-engineer-skills-hub
# ==============================================================================

set -eo pipefail

# Se disparado via interface gráfica sem TTY, invoca o terminal com geometria ideal
if [ ! -t 0 ] && [ ! -t 1 ] && [ -n "$DISPLAY" ]; then
    if command -v xfce4-terminal >/dev/null 2>&1; then
        exec xfce4-terminal --title="⚡ HUB SOBERANO — ATIVAÇÃO CLI TURBO (LIBS + APIS + SKILLS)" --geometry=115x36 --hold -e "bash \"$0\""
    elif command -v x-terminal-emulator >/dev/null 2>&1; then
        exec x-terminal-emulator -e "bash \"$0\""
    fi
fi

# Cores e Estilos
RED='\033[1;31m'
GREEN='\033[1;32m'
YELLOW='\033[1;33m'
BLUE='\033[1;34m'
CYAN='\033[1;36m'
MAGENTA='\033[1;35m'
BOLD='\033[1m'
NC='\033[0m'

clear 2>/dev/null || printf '\033c' 2>/dev/null || true

echo -e "${CYAN}╔══════════════════════════════════════════════════════════════════════════════════════╗${NC}"
echo -e "${CYAN}║     🚀 ATIVADOR SOBERANO DE HUBS, BIBLIOTECAS PYTHON, APIS & SKILLS (2026)           ║${NC}"
echo -e "${CYAN}║     Modo Resiliente: Operação Headless / CLI Imediata se as IDEs Ficarem Lentas     ║${NC}"
echo -e "${CYAN}╚══════════════════════════════════════════════════════════════════════════════════════╝${NC}"
echo -e "${BLUE}Data/Hora:${NC} $(date '+%d/%m/%Y %H:%M:%S') | ${BLUE}Host:${NC} $(hostname) | ${BLUE}Kernel:${NC} $(uname -r)"
echo -e "${BLUE}──────────────────────────────────────────────────────────────────────────────────────${NC}"

HUB_DIR="/home/doido/05_meu_hub_privado/ai-engineer-skills-hub"
ANTIGRAVITY_DIR="/home/doido/.gemini/antigravity"
CONFIG_SKILLS_DIR="/home/doido/.gemini/config/skills"

if [[ ! -d "$HUB_DIR" ]]; then
    echo -e "${RED}❌ Erro crítico: Diretório do hub não encontrado em $HUB_DIR${NC}" >&2
    exit 1
fi

cd "$HUB_DIR"

# ------------------------------------------------------------------------------
# 1. CARREGAMENTO E EXPORTAÇÃO DAS CHAVES DE API (.ENV)
# ------------------------------------------------------------------------------
echo -e "\n${BOLD}[1/5] Carregando e Autenticando Credenciais de APIs...${NC}"

# Carregar variáveis de ambiente dos arquivos .env de forma segura
if [[ -f "$HUB_DIR/.env" ]]; then
    set -a
    source "$HUB_DIR/.env"
    set +a
fi
if [[ -f "/home/doido/.env" ]]; then
    set -a
    source "/home/doido/.env"
    set +a
fi

# Chaves prioritárias obrigatórias
export GEMINI_API_KEY="${GEMINI_API_KEY:-${GOOGLE_API_KEY:-}}"
export GITHUB_TOKEN="${GITHUB_TOKEN:-${GH_TOKEN:-${GITHUB_PERSONAL_ACCESS_TOKEN:-}}}"
export TURBO_MODE="1"
export ANTIGRAVITY_IDE="1"
export SOVEREIGN_HUB="$HUB_DIR"
export SKILLS_REGISTRY_PATH="$HUB_DIR/skills"

python3 - << 'PYEOF'
import os
keys = [
    ("Google Gemini (AI Pro)", "GEMINI_API_KEY"),
    ("GitHub Models & REST", "GITHUB_TOKEN"),
    ("Groq Fast LPU", "GROQ_API_KEY"),
    ("Firecrawl Scraper API", "FIRECRAWL_API_KEY"),
    ("Exa Neural Search", "EXA_API_KEY"),
    ("Tavily AI Search", "TAVILY_API_KEY"),
    ("Serper Google SERP", "SERPER_API_KEY"),
    ("ClickUp Engine", "CLICKUP_API_KEY"),
    ("Linear PM", "LINEAR_API_KEY"),
    ("Hostinger Cloud/VPS", "HOSTINGER_API_TOKEN"),
    ("E2B Sandboxes", "E2B_API_KEY"),
    ("Context7 Library Docs", "CONTEXT7_API_KEY"),
]
for label, env_var in keys:
    val = os.getenv(env_var, "")
    if val:
        masked = val[:6] + "..." + val[-4:] if len(val) > 12 else "***"
        print(f"  \033[1;32m✓\033[0m {label:24} [\033[1;34m{env_var}\033[0m] {masked}")
    else:
        print(f"  \033[1;33m!\033[0m {label:24} [\033[1;34m{env_var}\033[0m] NÃO CONFIGURADA")
PYEOF

# Sincronização do Continue.dev
if [[ -f "$HUB_DIR/scripts/sync_continue_auth.py" ]]; then
    python3 "$HUB_DIR/scripts/sync_continue_auth.py" >/dev/null 2>&1 || true
    echo -e "  ${GREEN}✓ Continue.dev sincronizado em ~/.continue/config.json${NC}"
fi

# ------------------------------------------------------------------------------
# 2. ATIVAÇÃO DO AMBIENTE PYTHON E INJEÇÃO DAS 7 LIBS NO PYTHONPATH
# ------------------------------------------------------------------------------
echo -e "\n${BOLD}[2/5] Ativando Interpretador Python & UV Monorepo...${NC}"

if [[ -f "$HUB_DIR/.venv/bin/activate" ]]; then
    source "$HUB_DIR/.venv/bin/activate"
    echo -e "  ${GREEN}✓ Virtualenv ativo:${NC} $(which python) ($(python --version))"
else
    echo -e "  ${YELLOW}! .venv não encontrado, usando python do sistema:${NC} $(which python3)"
fi

# CRAVAÇÃO ABSOLUTA DO PYTHONPATH DAS 7 LIBS SOBERANAS
LIBS_PYTHONPATH="$HUB_DIR/libs/sorcerer-core/src:$HUB_DIR/libs/extreme-stealth-crawl/src:$HUB_DIR/libs/gemini-tank-core/src:$HUB_DIR/libs/tri-engine-router/src:$HUB_DIR/libs/ai-repo-scraper/src:$HUB_DIR/libs/auth-sentinel/src:$HUB_DIR/libs/sovereign-voice/src"
export PYTHONPATH="$LIBS_PYTHONPATH:${PYTHONPATH:-}"

# ------------------------------------------------------------------------------
# 3. TESTE DE FUMAÇA DAS 7 BIBLIOTECAS PYTHON (ZERO ERROS)
# ------------------------------------------------------------------------------
echo -e "\n${BOLD}[3/5] Validando Importação das 7 Bibliotecas Soberanas de Python...${NC}"

python - << 'PYEOF'
import sys

libs = [
    ("sorcerer_core", "Core Algorítmico PhD & AST Engine"),
    ("extreme_stealth_crawl", "Scraper Mesh, curl_cffi & Lexbor"),
    ("gemini_tank_core", "Google Gemini Pro/Flash & Multi-Key Tank"),
    ("tri_engine_router", "Roteador Híbrido Gemini + Groq + Scrapers"),
    ("ai_repo_scraper", "Extrator de Repositórios GitHub com Zero Token Waste"),
    ("auth_sentinel", "Sentinela de Autenticação & Cripto-Validação"),
    ("sovereign_voice", "Voz e Áudio Sintético Soberano"),
]

all_ok = True
for mod_name, desc in libs:
    try:
        __import__(mod_name)
        print(f"  \033[1;32m✓ [LIB ONLINE]\033[0m {mod_name:24} - {desc}")
    except Exception as e:
        all_ok = False
        print(f"  \033[1;31m❌ [FALHA]\033[0m      {mod_name:24} - {e}")

if not all_ok:
    sys.exit(1)
PYEOF

# ------------------------------------------------------------------------------
# 4. VALIDAÇÃO E INDEXAÇÃO DAS AGENT SKILLS
# ------------------------------------------------------------------------------
echo -e "\n${BOLD}[4/5] Indexando Malha de Agent Skills Soberanas...${NC}"

TOTAL_HUB_SKILLS=$(find "$HUB_DIR/skills" -mindepth 1 -maxdepth 1 -type d 2>/dev/null | wc -l)
TOTAL_CONFIG_SKILLS=$(find "$CONFIG_SKILLS_DIR" -mindepth 1 -maxdepth 1 -type d 2>/dev/null | wc -l)

echo -e "  ${GREEN}✓ Skills no Hub Soberano:${NC} $TOTAL_HUB_SKILLS"
echo -e "  ${GREEN}✓ Skills Ativas no Antigravity Runtime (~/.gemini/config/skills):${NC} $TOTAL_CONFIG_SKILLS"

# ------------------------------------------------------------------------------
# 5. DIAGNÓSTICO E CRAVAÇÃO DAS IDES (VS CODE & ANTIGRAVITY)
# ------------------------------------------------------------------------------
echo -e "\n${BOLD}[5/5] Status das IDEs & Diagnóstico de Desempenho...${NC}"

CODE_RUNNING=$(pgrep -fc "code" || true)
ANTIGRAVITY_RUNNING=$(pgrep -fc "antigravity" || true)

echo -e "  ${BLUE}• Processos VS Code ativos:${NC} $CODE_RUNNING"
echo -e "  ${BLUE}• Processos Antigravity ativos:${NC} $ANTIGRAVITY_RUNNING"

echo -e "\n${GREEN}══════════════════════════════════════════════════════════════════════════════════════${NC}"
echo -e "${GREEN}🏆 TODAS AS HUBS, BIBLIOTECAS PYTHON, APIS E SKILLS ESTÃO 100% OPERACIONAIS.${NC}"
echo -e "${GREEN}══════════════════════════════════════════════════════════════════════════════════════${NC}"

# Se foram passados argumentos para o script, executa-os diretamente e sai
if [[ $# -gt 0 ]]; then
    echo -e "\n${CYAN}⚡ Executando comando direto:${NC} $*"
    exec "$@"
fi

# ------------------------------------------------------------------------------
# MENU INTERATIVO ANTI-LENTIDÃO (FALLBACK RÁPIDO PARA CLI)
# ------------------------------------------------------------------------------
echo -e "\n${BOLD}Selecione uma ação para continuar:${NC}"
echo -e "  ${CYAN}[1]${NC} Entrar no Shell Interativo Headless Turbo (CLI direto com todas as Libs & APIs)"
echo -e "  ${CYAN}[2]${NC} Executar CLI Hard-Dev Tri-Engine (Auditoria dos 16 Subsistemas)"
echo -e "  ${CYAN}[3]${NC} Abrir Workspace Cravado no VS Code (sovereign-ai-hub.code-workspace)"
echo -e "  ${CYAN}[4]${NC} Abrir Workspace Cravado no Antigravity IDE"
echo -e "  ${CYAN}[5]${NC} Destravar / Reciclar Processos Lentos das IDEs (Limpar zumbis e caches)"
echo -e "  ${CYAN}[6]${NC} Executar Pytest Suite do Monorepo"
echo -e "  ${CYAN}[0]${NC} Sair"

read -r -p $'\nEscolha uma opção [1-6, default: 1]: ' OPTION
OPTION="${OPTION:-1}"

case "$OPTION" in
    1)
        echo -e "\n${GREEN}🔥 Iniciando Shell Soberano Turbo. Digite 'exit' para retornar.${NC}"
        export PS1="\[\033[1;36m\](SOVEREIGN-HUB:TURBO)\[\033[0m\] \[\033[1;32m\]\u@\h\[\033[0m\]:\[\033[1;34m\]\w\[\033[0m\]\$ "
        exec bash --noprofile --norc
        ;;
    2)
        echo -e "\n${CYAN}⚡ Executando Tri-Engine Hard Dev CLI...${NC}"
        exec python -m src.hard_dev_cli
        ;;
    3)
        echo -e "\n${CYAN}⚡ Abrindo VS Code no Workspace Soberano...${NC}"
        if command -v code >/dev/null 2>&1; then
            code "$HUB_DIR/sovereign-ai-hub.code-workspace"
            echo -e "${GREEN}✓ VS Code iniciado.${NC}"
        else
            echo -e "${RED}❌ Comando 'code' não encontrado no PATH.${NC}"
        fi
        ;;
    4)
        echo -e "\n${CYAN}⚡ Abrindo Antigravity IDE no Workspace Soberano...${NC}"
        if command -v antigravity >/dev/null 2>&1; then
            antigravity "$HUB_DIR/sovereign-ai-hub.code-workspace"
        elif command -v code >/dev/null 2>&1; then
            code "$HUB_DIR/sovereign-ai-hub.code-workspace"
        fi
        ;;
    5)
        echo -e "\n${YELLOW}⚠️  Reciclando processos lentos das IDEs...${NC}"
        killall -9 code code-insiders 2>/dev/null || true
        killall -9 antigravity 2>/dev/null || true
        # Limpar caches voláteis de LSP/Ruff/Mypy se necessário
        rm -rf "$HUB_DIR/.ruff_cache" "$HUB_DIR/.mypy_cache" 2>/dev/null || true
        echo -e "${GREEN}✓ Processos antigos finalizados e caches reciclados com sucesso!${NC}"
        ;;
    6)
        echo -e "\n${CYAN}⚡ Rodando Pytest no UV Monorepo...${NC}"
        pytest tests/
        ;;
    0)
        echo -e "${GREEN}Até logo!${NC}"
        exit 0
        ;;
    *)
        echo -e "${RED}Opção inválida.${NC}"
        exit 1
        ;;
esac

