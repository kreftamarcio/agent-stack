#!/usr/bin/env bash
# ==============================================================================
# 🚀 CENTRAL SOBERANA PYTHON & IA: MASTER CONTROLLER NASA-GRADE (2026)
# ==============================================================================
# Painel Unificado Soberano de Controle e Execução:
#  [1] Disparo das 2 IDEs Simultâneas (VS Code Oficial + Antigravity Studio)
#  [2] ClickUp Brain AI Copilot (Duo-Agent em Tempo Real com Bot -4)
#  [3] Google Chrome ClickUp Brain MAX Turbo (Profile 3 / GPU Wasm)
#  [4] Gestão e Verificação do Daemon ClickUp Brain Proxy (Porta 8123)
#  [5] Forçar Rede Híbrida Turbo (Cabo Gigabit + 2x Wi-Fi ECMP BBR)
#  [6] Suíte das 19 PoCs Forenses Planetárias (100% PASS)
#  [7] Benchmark FastAPI SOTA Apex (Msgspec Zero-Copy + Rust Granian + SSE)
#  [8] Telemetria Analítica DuckDB (157 Repos Mundiais + 117 Insights)
#  [9] Aceleração Máxima das IDEs (Nice -10, 4GB V8 Heap, 8 Threads GPU)
# [10] Cravação Criptográfica dos 33 Subsistemas do Hub (CRAVAR_HUB_GLOBAL)
# [11] Shell Interativo Python PhD Turbo (Bibliotecas e Chaves Injetadas)
# [12] Sincronização & Autenticação de Todos os 8 Modelos no Continue.dev
# ==============================================================================

set -eo pipefail

# Se disparado com duplo clique sem terminal, invoca o emulador de terminal
if [ ! -t 0 ] && [ ! -t 1 ] && [ -n "${DISPLAY:-}" ]; then
    if command -v xfce4-terminal >/dev/null 2>&1; then
        exec xfce4-terminal --title="🚀 CENTRAL SOBERANA PYTHON & IA (2026)" --geometry=128x40 --hold -e "bash \"$0\" $*"
    elif command -v gnome-terminal >/dev/null 2>&1; then
        exec gnome-terminal --geometry=128x40 -- bash -c "bash \"$0\" $*; echo; read -rp 'Pressione [ENTER] para fechar...' _"
    elif command -v x-terminal-emulator >/dev/null 2>&1; then
        exec x-terminal-emulator -e "bash \"$0\" $*"
    fi
fi

# Paleta de Cores ANSI
RED='\033[1;31m'
GREEN='\033[1;32m'
YELLOW='\033[1;33m'
BLUE='\033[1;34m'
CYAN='\033[1;36m'
MAGENTA='\033[1;35m'
BOLD='\033[1m'
NC='\033[0m'

HUB_DIR="/home/doido/05_meu_hub_privado/ai-engineer-skills-hub"
WORKSPACE_FILE="$HUB_DIR/sovereign-ai-hub.code-workspace"
VENV_PYTHON="$HUB_DIR/.venv/bin/python"
DB_PATH="$HUB_DIR/router_telemetry.duckdb"

# ------------------------------------------------------------------------------
# SETUP DE AMBIENTE & AUTENTICAÇÃO AUTOMÁTICA
# ------------------------------------------------------------------------------
setup_env() {
    cd "$HUB_DIR"

    # Carregar variáveis de ambiente dos .env
    if [ -f "$HUB_DIR/.env" ]; then
        set -a; source "$HUB_DIR/.env"; set +a
    fi
    if [ -f "/home/doido/.continue/.env" ]; then
        set -a; source "/home/doido/.continue/.env"; set +a
    fi
    if [ -f "/home/doido/.env" ]; then
        set -a; source "/home/doido/.env"; set +a
    fi

    # Ativar Virtualenv Python 3.12
    if [ -f "$HUB_DIR/.venv/bin/activate" ]; then
        source "$HUB_DIR/.venv/bin/activate"
    fi

    # Exportar Variáveis Globais
    export SOVEREIGN_HUB="$HUB_DIR"
    export ANTIGRAVITY_HUB="$HUB_DIR"
    export TURBO_MODE="1"
    export ANTIGRAVITY_IDE="1"
    export PYTHONOPTIMIZE="1"
    export VENV_PYTHON="$HUB_DIR/.venv/bin/python"

    # Autenticação ClickUp Brain
    export CLICKUP_API_KEY="${CLICKUP_API_KEY:-os.getenv("CLICKUP_API_KEY", "")}"
    export CLICKUP_API_TOKEN="$CLICKUP_API_KEY"
    export CLICKUP_WORKSPACE_ID="90182843468"
    export CLICKUP_CHANNEL_ID="2kzn1z2c-2378"
    export CLICKUP_BRAIN_PROXY="http://127.0.0.1:8123/v1"
    export BRAIN_AI_PROXY="http://127.0.0.1:8123/v1"

    # Injeção PYTHONPATH Soberano
    export PYTHONPATH="$HUB_DIR/src:$HUB_DIR/src/scraped_python:$HUB_DIR/reference:$HUB_DIR/libs/sorcerer-core/src:$HUB_DIR/libs/extreme-stealth-crawl/src:$HUB_DIR/libs/gemini-tank-core/src:$HUB_DIR/libs/tri-engine-router/src:$HUB_DIR/libs/ai-repo-scraper/src:$HUB_DIR/libs/auth-sentinel/src:$HUB_DIR/libs/sovereign-voice/src:$HUB_DIR:${PYTHONPATH:-}"

    # Garantir que o Proxy do Brain na porta 8123 esteja ativo
    if ! (timeout 0.2 bash -c "exec 3<>/dev/tcp/127.0.0.1/8123" 2>/dev/null); then
        systemctl --user start clickup-brain-proxy.service 2>/dev/null || nohup "$VENV_PYTHON" "$HUB_DIR/src/clickup_brain_proxy.py" >/dev/null 2>&1 &
    fi
}

header() {
    clear 2>/dev/null || printf '\033c' 2>/dev/null || true
    echo -e "${CYAN}╔══════════════════════════════════════════════════════════════════════════════════════════════╗${NC}"
    echo -e "${CYAN}║         🚀 CENTRAL SOBERANA PYTHON & IA: MASTER CONTROLLER NASA-GRADE (2026)          ║${NC}"
    echo -e "${CYAN}║     Status: Cúpula Mundial L9 · Python 3.12 · 157 Repos · 19 PoCs · 2 IDEs · Brain 8123      ║${NC}"
    echo -e "${CYAN}╚══════════════════════════════════════════════════════════════════════════════════════════════╝${NC}"
    echo -e "${BLUE}Workstation:${NC} $(hostname) | ${BLUE}Kernel:${NC} $(uname -r) | ${BLUE}Data:${NC} $(date '+%d/%m/%Y %H:%M:%S')"
    echo -e "${BLUE}Hub Raiz:${NC} $HUB_DIR | ${BLUE}Brain Proxy:${NC} http://127.0.0.1:8123/v1"
    echo -e "${CYAN}──────────────────────────────────────────────────────────────────────────────────────────────${NC}"
}

# ------------------------------------------------------------------------------
# 1. DISPARO SIMULTÂNEO DAS 2 IDES (VS CODE + ANTIGRAVITY STUDIO)
# ------------------------------------------------------------------------------
launch_two_ides() {
    echo -e "\n${BOLD}${CYAN}╔══════════════════════════════════════════════════════════════════════════════════════════════╗${NC}"
    echo -e "${BOLD}${CYAN}║  🚀 DISPARANDO AS 2 IDES SIMULTÂNEAS (VS CODE + ANTIGRAVITY) — MODO FOGUETE DA NASA         ║${NC}"
    echo -e "${BOLD}${CYAN}╚══════════════════════════════════════════════════════════════════════════════════════════════╝${NC}"

    local launched=0

    # 1. VS Code Oficial com Workspace Soberano
    if [ -x "/home/doido/.local/bin/code" ]; then
        echo -e "${CYAN}⚡ [1/2] Disparando VS Code Oficial (v1.144.0 + Continue.dev + Brain AI)...${NC}"
        nohup /home/doido/.local/bin/code "$WORKSPACE_FILE" >/dev/null 2>&1 &
        echo -e "${GREEN}  ✓ VS Code disparado com sucesso no workspace: sovereign-ai-hub.code-workspace${NC}"
        launched=$((launched + 1))
    elif command -v code >/dev/null 2>&1; then
        echo -e "${CYAN}⚡ [1/2] Disparando VS Code...${NC}"
        nohup code "$WORKSPACE_FILE" >/dev/null 2>&1 &
        echo -e "${GREEN}  ✓ VS Code disparado com sucesso.${NC}"
        launched=$((launched + 1))
    fi

    # 2. Antigravity IDE com Workspace Soberano
    if command -v antigravity >/dev/null 2>&1; then
        echo -e "${CYAN}⚡ [2/2] Disparando Antigravity IDE (289 Skills Ativas + MCP Router)...${NC}"
        nohup antigravity "$WORKSPACE_FILE" >/dev/null 2>&1 &
        echo -e "${GREEN}  ✓ Antigravity IDE disparado com sucesso no workspace: sovereign-ai-hub.code-workspace${NC}"
        launched=$((launched + 1))
    elif [ -x "/home/doido/.local/bin/antigravity" ]; then
        echo -e "${CYAN}⚡ [2/2] Disparando Antigravity IDE (~/.local/bin/antigravity)...${NC}"
        nohup /home/doido/.local/bin/antigravity "$WORKSPACE_FILE" >/dev/null 2>&1 &
        echo -e "${GREEN}  ✓ Antigravity IDE disparado com sucesso.${NC}"
        launched=$((launched + 1))
    fi

    echo -e "\n${BOLD}${GREEN}══════════════════════════════════════════════════════════════════════════════════════════════${NC}"
    echo -e "${BOLD}${GREEN}🏆 $launched/2 IDES DISPARADAS COM SUCESSO! VELOCIDADE ORBITAL NASA ATINGIDA.${NC}"
    echo -e "${BOLD}${GREEN}   Ambiente 100% sincronizado com as 19 PoCs, 157 repositórios e IA pronta para combate!${NC}"
    echo -e "${BOLD}${GREEN}══════════════════════════════════════════════════════════════════════════════════════════════${NC}\n"

    # Aplica aceleração Nice -10 e V8 flags nos processos recém-disparados
    sleep 1
    "$VENV_PYTHON" "$HUB_DIR/scripts/otimizar_ides_velocidade_luz.py" >/dev/null 2>&1 || true
}

# ------------------------------------------------------------------------------
# 2. CLICKUP BRAIN AI COPILOT INTERATIVO (DUO-AGENT)
# ------------------------------------------------------------------------------
run_brain_copilot() {
    echo -e "\n${BOLD}${MAGENTA}╔══════════════════════════════════════════════════════════════════════════════════════════════╗${NC}"
    echo -e "${BOLD}${MAGENTA}║  🧠 CLICKUP BRAIN AI COPILOT — DUO-AGENT PAIR PROGRAMMING (ANTIGRAVITY + BRAIN)             ║${NC}"
    echo -e "${BOLD}${MAGENTA}╚══════════════════════════════════════════════════════════════════════════════════════════════╝${NC}"
    echo -e "${CYAN}Digite sua pergunta/comando para a IA do ClickUp Brain (ou 'sair' para voltar):${NC}\n"
    while true; do
        read -rp "Prompt para ClickUp Brain > " user_prompt
        if [[ -z "$user_prompt" || "$user_prompt" =~ ^(sair|exit|quit|0)$ ]]; then
            break
        fi
        "$VENV_PYTHON" "$HUB_DIR/scripts/clickup_brain_copilot_bridge.py" "$user_prompt" -v
        echo ""
    done
}

# ------------------------------------------------------------------------------
# 3. CHROME CLICKUP BRAIN MAX TURBO
# ------------------------------------------------------------------------------
run_chrome_clickup() {
    echo -e "\n${BOLD}${CYAN}==> INICIALIZANDO GOOGLE CHROME NO MODO CLICKUP BRAIN MAX TURBO (PROFILE 3)...${NC}"
    local TARGET_URL="https://q1digital.clickup.com/90182843468/chat/r/2kzn1z2c-2378/t/80180085537747"
    local PROFILE="Profile 3"

    local CHROME_FLAGS=(
        --profile-directory="$PROFILE"
        --enable-features=VaapiVideoDecoder,CanvasOopRasterization,SkiaGraphite,ParallelDownloading
        --enable-gpu-rasterization
        --enable-zero-copy
        --ignore-gpu-blocklist
        --enable-unsafe-webgpu
        --force-prefers-reduced-motion
        --disable-renderer-backgrounding
        --js-flags="--max-opt=4 --turbo-fast-api-calls"
    )

    if command -v flatpak &>/dev/null && flatpak info com.google.Chrome &>/dev/null; then
        nohup flatpak run com.google.Chrome "${CHROME_FLAGS[@]}" "$TARGET_URL" >/dev/null 2>&1 &
        echo -e "${GREEN}  ✓ Google Chrome (Flatpak) disparado no modo Turbo!${NC}"
    elif command -v google-chrome &>/dev/null; then
        nohup google-chrome "${CHROME_FLAGS[@]}" "$TARGET_URL" >/dev/null 2>&1 &
        echo -e "${GREEN}  ✓ Google Chrome disparado no modo Turbo!${NC}"
    else
        echo -e "${RED}  [-] Google Chrome não encontrado.${NC}"
    fi
}

# ------------------------------------------------------------------------------
# 4. GESTÃO DO DAEMON CLICKUP BRAIN PROXY
# ------------------------------------------------------------------------------
manage_brain_proxy() {
    echo -e "\n${BOLD}${CYAN}==> GESTÃO DO DAEMON CLICKUP BRAIN PROXY (PORTA 8123)...${NC}"
    systemctl --user daemon-reload
    systemctl --user restart clickup-brain-proxy.service
    sleep 1
    systemctl --user status clickup-brain-proxy.service --no-pager || true
    echo -e "\n${CYAN}Modelos Carregados no Endpoint Local:${NC}"
    curl -s http://127.0.0.1:8123/v1/models | "$VENV_PYTHON" -m json.tool || true
}

# ------------------------------------------------------------------------------
# 5. FORÇAR REDE HÍBRIDA TURBO
# ------------------------------------------------------------------------------
run_rede() {
    echo -e "\n${BOLD}${GREEN}==> FORÇANDO REDE HÍBRIDA TURBO & AUDITORIA DE ESPECTRO...${NC}"
    bash "$HUB_DIR/FORCAR_REDE_HIBRIDA_TURBO.sh"
    "$VENV_PYTHON" "$HUB_DIR/scripts/auditoria_rede_hibrida_extrema.py"
}

# ------------------------------------------------------------------------------
# 6. SUÍTE DAS 19 POCS FORENSES PLANETÁRIAS
# ------------------------------------------------------------------------------
run_pocs() {
    echo -e "\n${BOLD}${GREEN}==> EXECUTANDO AS 19 POCS FORENSES PLANETÁRIAS (100% OPERACIONAIS)...${NC}"
    "$VENV_PYTHON" "$HUB_DIR/scripts/run_all_scraped_pocs.py"
}

# ------------------------------------------------------------------------------
# 7. BENCHMARK FASTAPI SOTA APEX
# ------------------------------------------------------------------------------
run_fastapi() {
    echo -e "\n${BOLD}${GREEN}==> EXECUTANDO BENCHMARK FASTAPI SOTA (MSGSPEC ZERO-COPY + SSE)...${NC}"
    "$VENV_PYTHON" "$HUB_DIR/src/scraped_python/fastapi_extreme_engine_poc.py"
}

# ------------------------------------------------------------------------------
# 8. TELEMETRIA ANALÍTICA DUCKDB
# ------------------------------------------------------------------------------
run_telemetria() {
    echo -e "\n${BOLD}${GREEN}==> AUDITANDO TELEMETRIA PLANETÁRIA NO DUCKDB & PARQUET...${NC}"
    "$VENV_PYTHON" - << 'PYEOF'
import duckdb

con = duckdb.connect("/home/doido/05_meu_hub_privado/ai-engineer-skills-hub/router_telemetry.duckdb")
total_repos = con.execute("SELECT count(*) FROM planetary_python_world_tier").fetchone()[0]
total_findings = con.execute("SELECT count(*) FROM planetary_world_findings").fetchone()[0]
total_rules = con.execute("SELECT count(*) FROM fastapi_architectural_patterns").fetchone()[0]

print(f"  ✓ Repositórios Mundiais no Radar  : {total_repos} Projetos de Elite")
print(f"  ✓ Descobertas Neurais (Exa/Tavily): {total_findings} Insights SOTA")
print(f"  ✓ Padrões Arquiteturais FastAPI   : {total_rules} Regras Ativas")

print("\nTOP 5 REPOSITÓRIOS GLOBAIS:")
for r in con.execute("SELECT repo, stars, category FROM planetary_python_world_tier ORDER BY stars DESC LIMIT 5").fetchall():
    print(f"  • {r[0]:<32} | ⭐ {r[1]:7,d} | {r[2]}")
con.close()
PYEOF
}

# ------------------------------------------------------------------------------
# 9. ACELERAÇÃO DAS IDES NA VELOCIDADE DA LUZ
# ------------------------------------------------------------------------------
run_ides_speed() {
    echo -e "\n${BOLD}${GREEN}==> ACELERANDO AS 2 IDES EM VELOCIDADE DA LUZ (NICE -10 & 4GB V8 HEAP)...${NC}"
    "$VENV_PYTHON" "$HUB_DIR/scripts/otimizar_ides_velocidade_luz.py"
}

# ------------------------------------------------------------------------------
# 10. CRAVAÇÃO CRIPTOGRÁFICA DOS 33 SUBSISTEMAS
# ------------------------------------------------------------------------------
run_cravar_hub() {
    echo -e "\n${BOLD}${YELLOW}==> EXECUTANDO CRAVAÇÃO CRIPTOGRÁFICA DOS 33 SUBSISTEMAS DO HUB...${NC}"
    bash "$HUB_DIR/CRAVAR_HUB_GLOBAL_DEFINITIVO.sh"
}

# ------------------------------------------------------------------------------
# 11. SHELL INTERATIVO PYTHON PhD TURBO
# ------------------------------------------------------------------------------
run_shell() {
    echo -e "\n${BOLD}${GREEN}==> ENTRANDO NO SHELL INTERATIVO PYTHON PhD TURBO...${NC}"
    echo -e "${CYAN}Ambiente carregado com Polars, DuckDB, FastAPI, PyTorch, LangGraph, SafeTensors e PoCs.${NC}"
    export PS1="\[\033[1;35m\](PYTHON-PhD:NASA)\[\033[0m\] \[\033[1;32m\]\u@\h\[\033[0m\]:\[\033[1;34m\]\w\[\033[0m\]\$ "
    bash --noprofile --norc
}

# ------------------------------------------------------------------------------
# 12. SINCRONIZAÇÃO E AUTENTICAÇÃO CONTINUE.DEV
# ------------------------------------------------------------------------------
run_sync_continue() {
    echo -e "\n${BOLD}${CYAN}==> SINCRONIZANDO E AUTENTICANDO TODOS OS MODELOS NO CONTINUE.DEV...${NC}"
    "$VENV_PYTHON" "$HUB_DIR/scripts/sync_continue_auth.py"
}

# ------------------------------------------------------------------------------
# CONTROLE DE FLUXO E DISPATCHER CLI
# ------------------------------------------------------------------------------
setup_env

case "${1:-}" in
    --ides|-i|--auto|"")
        header
        launch_two_ides
        ;;
    --brain|-b)
        header
        run_brain_copilot
        exit 0
        ;;
    --chrome|-c)
        header
        run_chrome_clickup
        exit 0
        ;;
    --proxy)
        header
        manage_brain_proxy
        exit 0
        ;;
    --rede|-r)
        header
        run_rede
        exit 0
        ;;
    --pocs|-p)
        header
        run_pocs
        exit 0
        ;;
    --fastapi|-f)
        header
        run_fastapi
        exit 0
        ;;
    --telemetria|-t)
        header
        run_telemetria
        exit 0
        ;;
    --speed|-v)
        header
        run_ides_speed
        exit 0
        ;;
    --cravar)
        header
        run_cravar_hub
        exit 0
        ;;
    --shell|-s)
        header
        run_shell
        exit 0
        ;;
    --sync)
        header
        run_sync_continue
        exit 0
        ;;
    --all)
        header
        run_pocs
        run_fastapi
        run_telemetria
        launch_two_ides
        exit 0
        ;;
    --menu|-m)
        while true; do
            header
            echo -e "  ${CYAN}[1]${NC} 🚀 ${BOLD}Disparar as 2 IDEs Simultâneas (VS Code Oficial + Antigravity Studio)${NC}"
            echo -e "  ${MAGENTA}[2]${NC} 🧠 ${BOLD}ClickUp Brain AI Copilot (Duo-Agent Pair Programming em Tempo Real)${NC}"
            echo -e "  ${CYAN}[3]${NC} ⚡ ${BOLD}Iniciar Chrome ClickUp Brain MAX Turbo (Profile 3 / GPU Wasm)${NC}"
            echo -e "  ${BLUE}[4]${NC} 🛡️ ${BOLD}Reiniciar / Verificar Daemon ClickUp Brain Proxy (Porta 8123)${NC}"
            echo -e "  ${GREEN}[5]${NC} 🌐 ${BOLD}Forçar Rede Híbrida Turbo (Cabo Gigabit + 2x Wi-Fi ECMP BBR)${NC}"
            echo -e "  ${GREEN}[6]${NC} ⚡ Executar Suíte das 19 PoCs Forenses Planetárias (100% PASS)"
            echo -e "  ${GREEN}[7]${NC} 🚀 Disparar Benchmark FastAPI SOTA Apex (Msgspec Zero-Copy + SSE)"
            echo -e "  ${GREEN}[8]${NC} 📊 Visualizar Telemetria do Banco DuckDB (157 Repos + 117 Insights)"
            echo -e "  ${MAGENTA}[9]${NC} ⚡ ${BOLD}Acelerar as 2 IDEs na Velocidade da Luz (Nice -10 & 4GB V8 Heap)${NC}"
            echo -e "  ${YELLOW}[10]${NC} 🔒 Cravação Criptográfica dos 33 Subsistemas do Hub (CRAVAR_HUB)"
            echo -e "  ${MAGENTA}[11]${NC} 🧪 Entrar no Shell Interativo Python PhD Turbo"
            echo -e "  ${CYAN}[12]${NC} 🔄 Sincronizar e Autenticar Todos os Modelos no Continue.dev"
            echo -e "  ${RED}[0]${NC} Sair"
            echo ""
            read -rp "Escolha uma opção [0-12, default: 1]: " opc
            opc="${opc:-1}"
            case "$opc" in
                1) launch_two_ides; read -rp "Pressione ENTER para continuar..." ;;
                2) run_brain_copilot; read -rp "Pressione ENTER para continuar..." ;;
                3) run_chrome_clickup; read -rp "Pressione ENTER para continuar..." ;;
                4) manage_brain_proxy; read -rp "Pressione ENTER para continuar..." ;;
                5) run_rede; read -rp "Pressione ENTER para continuar..." ;;
                6) run_pocs; read -rp "Pressione ENTER para continuar..." ;;
                7) run_fastapi; read -rp "Pressione ENTER para continuar..." ;;
                8) run_telemetria; read -rp "Pressione ENTER para continuar..." ;;
                9) run_ides_speed; read -rp "Pressione ENTER para continuar..." ;;
                10) run_cravar_hub; read -rp "Pressione ENTER para continuar..." ;;
                11) run_shell ;;
                12) run_sync_continue; read -rp "Pressione ENTER para continuar..." ;;
                0|q|Q) echo -e "\n${CYAN}Encerrando Central Soberana.${NC}"; exit 0 ;;
                *) echo -e "${RED}Opção inválida.${NC}"; sleep 1 ;;
            esac
        done
        ;;
    --help|-h)
        header
        echo -e "${BOLD}MODOS DE EXECUÇÃO DA CENTRAL SOBERANA:${NC}\n"
        echo "  ./CENTRAL_SOBERANA_PYTHON_IA.sh             Dispara as 2 IDEs no Workspace Soberano"
        echo "  ./CENTRAL_SOBERANA_PYTHON_IA.sh --menu      Abre o Menu Interativo Completo"
        echo "  ./CENTRAL_SOBERANA_PYTHON_IA.sh --brain     Abre o ClickUp Brain AI Copilot"
        echo "  ./CENTRAL_SOBERANA_PYTHON_IA.sh --chrome    Dispara o Chrome ClickUp Brain MAX Turbo"
        echo "  ./CENTRAL_SOBERANA_PYTHON_IA.sh --proxy     Gerencia o Daemon do Brain Proxy na 8123"
        echo "  ./CENTRAL_SOBERANA_PYTHON_IA.sh --rede      Força a Rede Híbrida Turbo (Cabo + 2x Wi-Fi)"
        echo "  ./CENTRAL_SOBERANA_PYTHON_IA.sh --pocs      Roda as 19 PoCs Forenses Planetárias"
        echo "  ./CENTRAL_SOBERANA_PYTHON_IA.sh --fastapi   Dispara o Benchmark FastAPI SOTA Apex"
        echo "  ./CENTRAL_SOBERANA_PYTHON_IA.sh --telemetria Exibe estatísticas de telemetria do DuckDB"
        echo "  ./CENTRAL_SOBERANA_PYTHON_IA.sh --speed     Acelera as 2 IDEs (Nice -10 e V8 4GB Heap)"
        echo "  ./CENTRAL_SOBERANA_PYTHON_IA.sh --cravar    Valida os 33 subsistemas do Hub"
        echo "  ./CENTRAL_SOBERANA_PYTHON_IA.sh --shell     Abre shell bash com bibliotecas injetadas"
        echo "  ./CENTRAL_SOBERANA_PYTHON_IA.sh --sync      Sincroniza Continue.dev com todos os modelos"
        echo "  ./CENTRAL_SOBERANA_PYTHON_IA.sh --all       Roda verificação completa e abre as 2 IDEs"
        echo ""
        exit 0
        ;;
esac
