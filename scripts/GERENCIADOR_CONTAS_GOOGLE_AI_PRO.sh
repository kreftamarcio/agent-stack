#!/usr/bin/env bash
# ==============================================================================
# 🚀 GERENCIADOR SOBERANO DAS 25 CONTAS GOOGLE AI PRO (JIO) - ANTIGRAVITY IDE
# ==============================================================================
# Versão Blindada: Sem encerramentos abruptos, navegação rápida por número [01-25]
# e integração direta com os Perfis 1 a 25 do Google Chrome.

# --- 0. AUTO-LANÇAMENTO NO TERMINAL SE CLICADO VIA DUPLO CLIQUE NA GUI ---
if [ ! -t 0 ] && [ ! -t 1 ] && [ -n "${DISPLAY:-}" ]; then
    if command -v xfce4-terminal >/dev/null 2>&1; then
        exec xfce4-terminal --title="⚡ GERENCIADOR CONTAS GOOGLE AI PRO" --geometry=115x35 --hold -e "bash \"$0\" $*"
    elif command -v gnome-terminal >/dev/null 2>&1; then
        exec gnome-terminal --title="⚡ GERENCIADOR CONTAS GOOGLE AI PRO" -- bash -c "bash \"$0\" $*"
    elif command -v x-terminal-emulator >/dev/null 2>&1; then
        exec x-terminal-emulator -e "bash \"$0\" $*"
    fi
fi

HUB_DIR="/home/doido/05_meu_hub_privado/ai-engineer-skills-hub"
PYTHON_BIN="$HUB_DIR/.venv/bin/python"
AUTH_SCRIPT="$HUB_DIR/src/authenticate_gemini_accounts.py"
CRAVAR_SCRIPT="$HUB_DIR/src/cravar_autenticacoes_jio.py"
AUTO_AUTH_SCRIPT="$HUB_DIR/src/auto_auth_gemini_slots.py"

# Fallback para python3 do sistema se venv não estiver ativo
if [ ! -f "$PYTHON_BIN" ]; then
    PYTHON_BIN="python3"
fi

# Cores ANSI
RED='\033[1;31m'
GREEN='\033[1;32m'
YELLOW='\033[1;33m'
BLUE='\033[1;34m'
CYAN='\033[1;36m'
MAGENTA='\033[1;35m'
BOLD='\033[1m'
DIM='\033[2m'
NC='\033[0m'

clear_screen() {
    clear 2>/dev/null || printf '\033c' 2>/dev/null || true
}

pause_key() {
    echo ""
    read -rp "Pressione [ENTER] para retornar ao menu..." dummy
}

get_active_account() {
    local active_acc="Desconhecido"
    if [ -f "/home/doido/.gemini/google_accounts.json" ]; then
        active_acc=$(grep -o '"active": *"[^"]*"' /home/doido/.gemini/google_accounts.json 2>/dev/null | cut -d'"' -f4 || echo "Desconhecido")
    fi
    echo "$active_acc"
}

header() {
    clear_screen
    local active_acc
    active_acc=$(get_active_account)
    echo -e "${CYAN}╔════════════════════════════════════════════════════════════════════════════════════════════╗${NC}"
    echo -e "${CYAN}║     ⚡ PAINEL SOBERANO DAS 25 CONTAS GOOGLE AI PRO / JIO — ANTIGRAVITY IDE (2026)    ║${NC}"
    echo -e "${CYAN}╚════════════════════════════════════════════════════════════════════════════════════════════╝${NC}"
    echo -e " Conta Ativa na IDE: ${GREEN}${BOLD}${active_acc}${NC} | Status: ${GREEN}CRAVADO & ISOLADO (25/25 PERFIS)${NC}"
    echo -e "${CYAN}────────────────────────────────────────────────────────────────────────────────────────────${NC}"
}

show_numbered_table() {
    header
    echo -e "${YELLOW}${BOLD}SLOTS OFICIAIS DE CONTAS (VINCULADOS AOS PERFIS 1 A 25 DO CHROME):${NC}"
    cat << 'EOF'
  [01] kreftamarcio1@gmail.com           (Profile 1)   │  [14] ferreiradedetizadora252@gmail.com (Profile 14)
  [02] devtest1960@gmail.com             (Profile 2)   │  [15] marifatsaptareal@gmail.com        (Profile 15)
  [03] q1digitalfreela@gmail.com         (Profile 3)   │  [16] devteste1964@gmail.com            (Profile 16)
  [04] marciokrefta1@gmail.com           (Profile 4)   │  [17] devtest1963@gmail.com             (Profile 17)
  [05] devteste1961@gmail.com            (Profile 5)   │  [18] mkfcopilot@gmail.com              (Profile 18)
  [06] marciokrefta10@gmail.com          (Profile 6)   │  [19] mkfgemini2@gmail.com              (Profile 19)
  [07] kreftamarcio4@gmail.com           (Profile 7)   │  [20] mkfdev123@gmail.com               (Profile 20)
  [08] marcinholindinhu@gmail.com        (Profile 8)   │  [21] mkfdev12@gmail.com                (Profile 21)
  [09] marciokrefta09@gmail.com          (Profile 9)   │  [22] tacoassessoria@gmail.com          (Profile 22)
  [10] devteste1962@gmail.com            (Profile 10)  │  [23] sakibulahmedur2787@gmail.com      (Profile 23)
  [11] marciokrefta05@gmail.com          (Profile 11)  │  [24] mmkflindo@gmail.com               (Profile 24)
  [12] mkfgemini@gmail.com               (Profile 12)  │  [25] fkmf19958@gmail.com               (Profile 25)
  [13] kreftamarcio5@gmail.com           (Profile 13)  │
EOF
    echo -e "${CYAN}────────────────────────────────────────────────────────────────────────────────────────────${NC}"
}

normalize_number() {
    local val="$1"
    val=$(echo "$val" | sed 's/^0*//')
    if [ -z "$val" ]; then
        val="0"
    fi
    echo "$val"
}

action_switch() {
    show_numbered_table
    echo -e "${BLUE}${BOLD}[1] ALTERNAR CONTA ATIVA NO ANTIGRAVITY (SWITCH DIRETO)${NC}"
    echo -e "Digite o número do slot desejado [1-25] ou 0 para cancelar:"
    read -rp ">> Slot: " raw_num
    
    local num
    num=$(normalize_number "$raw_num")
    
    if [[ "$num" =~ ^[1-9]$|^[1-2][0-9]$ ]] && [ "$num" -le 25 ]; then
        echo -e "\n${YELLOW}Processando ativação do Slot [$num]...${NC}"
        "$PYTHON_BIN" "$AUTH_SCRIPT" switch "$num"
    else
        echo -e "${YELLOW}Ação cancelada ou número inválido.${NC}"
    fi
    pause_key
}

action_browser() {
    show_numbered_table
    echo -e "${CYAN}${BOLD}[2] ABRIR GOOGLE CHROME NO PERFIL ISOLADO DA CONTA${NC}"
    echo -e "Abre o navegador na sessão já logada daquela conta para evitar erros de cookie."
    echo -e "Digite o número do slot desejado [1-25] ou 0 para cancelar:"
    read -rp ">> Slot: " raw_num
    
    local num
    num=$(normalize_number "$raw_num")
    
    if [[ "$num" =~ ^[1-9]$|^[1-2][0-9]$ ]] && [ "$num" -le 25 ]; then
        echo -e "\n${GREEN}Iniciando Google Chrome no perfil do Slot [$num]...${NC}"
        "$PYTHON_BIN" "$AUTH_SCRIPT" browser "$num"
    else
        echo -e "${YELLOW}Ação cancelada ou número inválido.${NC}"
    fi
    pause_key
}

action_auto_auth() {
    show_numbered_table
    echo -e "${GREEN}${BOLD}[3] AUTENTICAÇÃO EXPRESSA & CAPTURA AUTOMÁTICA DE SLOT${NC}"
    echo -e "Abre o Chrome no perfil correto e monitora a captura do token OAuth da IDE em tempo real."
    echo -e "Digite o número do slot para autenticar [1-25] ou 0 para cancelar:"
    read -rp ">> Slot: " raw_num
    
    local num
    num=$(normalize_number "$raw_num")
    
    if [[ "$num" =~ ^[1-9]$|^[1-2][0-9]$ ]] && [ "$num" -le 25 ]; then
        "$PYTHON_BIN" "$AUTO_AUTH_SCRIPT" "$num"
    else
        echo -e "${YELLOW}Ação cancelada ou número inválido.${NC}"
    fi
    pause_key
}

action_save() {
    show_numbered_table
    echo -e "${GREEN}${BOLD}[4] SALVAR / FIXAR MANUALMENTE CREDENCIAIS ATUAIS DA IDE NO SLOT${NC}"
    echo -e "Grava os tokens já presentes em ~/.gemini/oauth_creds.json no slot numérico."
    echo -e "Digite o número do slot onde deseja fixar [1-25] ou 0 para cancelar:"
    read -rp ">> Slot: " raw_num
    
    local num
    num=$(normalize_number "$raw_num")
    
    if [[ "$num" =~ ^[1-9]$|^[1-2][0-9]$ ]] && [ "$num" -le 25 ]; then
        echo -e "\n${YELLOW}Gravando credenciais no Slot [$num]...${NC}"
        "$PYTHON_BIN" "$AUTH_SCRIPT" save "$num"
    else
        echo -e "${YELLOW}Ação cancelada ou número inválido.${NC}"
    fi
    pause_key
}

action_audit() {
    header
    echo -e "${MAGENTA}${BOLD}AUDITORIA CRIPTOGRÁFICA EM TEMPO REAL (VALIDAÇÃO GOOGLE API)...${NC}\n"
    "$PYTHON_BIN" "$AUTH_SCRIPT" audit
    pause_key
}

action_cravar() {
    header
    echo -e "${YELLOW}${BOLD}RE-EXECUTANDO CRAVAÇÃO SOBERANA DE TODOS OS 25 SLOTS...${NC}\n"
    "$PYTHON_BIN" "$CRAVAR_SCRIPT"
    pause_key
}

action_reload_tip() {
    header
    echo -e "${YELLOW}${BOLD}COMO RECARREGAR A IDE APÓS TROCAR DE CONTA:${NC}\n"
    echo -e "1. Na janela do Antigravity IDE, aperte: ${CYAN}${BOLD}Ctrl + Shift + P${NC}"
    echo -e "2. Digite: ${GREEN}${BOLD}Developer: Reload Window${NC} e dê [ENTER]."
    echo ""
    echo "Isso reinicia o Language Server instantaneamente com as novas credenciais."
    pause_key
}

main_menu() {
    while true; do
        show_numbered_table
        echo -e "${BOLD}AÇÕES SOBERANAS DISPONÍVEIS:${NC}"
        echo -e "  ${BLUE}1)${NC}  Alternar Conta Ativa no Antigravity (Switch por Slot [1-25])"
        echo -e "  ${CYAN}2)${NC}  Abrir Google Chrome no Perfil do Slot [1-25] (Sessão Google Pronta)"
        echo -e "  ${GREEN}3)${NC}  Autenticação Expressa & Captura Automática de Slot (1 Clique)"
        echo -e "  ${GREEN}4)${NC}  Salvar Manualmente Credenciais Atuais da IDE no Slot [1-25]"
        echo -e "  ${MAGENTA}5)${NC}  Auditoria Criptográfica Completa (Status e Quotas das 25 Contas)"
        echo -e "  ${YELLOW}6)${NC}  Cravar Novamente Todos os 25 Slots e Certificados"
        echo -e "  ${BLUE}7)${NC}  Instrução de Recarregamento Rápido da IDE (Developer: Reload Window)"
        echo -e "  ${RED}0)${NC}  Sair"
        echo ""
        read -rp "Escolha uma opção [0-7]: " opt
        
        case "$opt" in
            1) action_switch ;;
            2) action_browser ;;
            3) action_auto_auth ;;
            4) action_save ;;
            5) action_audit ;;
            6) action_cravar ;;
            7) action_reload_tip ;;
            0) clear_screen; echo -e "${GREEN}Painel Soberano finalizado com sucesso.${NC}"; exit 0 ;;
            *) echo -e "${RED}Opção inválida!${NC}"; sleep 1 ;;
        esac
    done
}

main_menu
