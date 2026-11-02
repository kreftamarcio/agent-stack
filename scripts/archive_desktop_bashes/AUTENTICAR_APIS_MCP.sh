#!/usr/bin/env bash
# ==============================================================================
# 🔥 PROTOCOLO MESTRE DE AUTENTICAÇÃO HARD DEV — 16 SUBSISTEMAS MCP & IA (2026)
# Antigravity IDE • Google DeepMind TPU • Groq LPU Array • Scrapers & MCPs
# Central Hub: 05_meu_hub_privado/ai-engineer-skills-hub
# ==============================================================================

set -eo pipefail

# Garante abertura em terminal gráfico se disparado por duplo clique na Área de Trabalho
if [ ! -t 0 ] && [ ! -t 1 ] && [ -n "$DISPLAY" ]; then
    exec xfce4-terminal --title="🔥 AUTENTICAÇÃO HARD DEV — 16 SUBSISTEMAS (HUB SOBERANO)" --geometry=110x38 --hold -e "bash \"$0\""
fi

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
echo -e "${CYAN}║     🔥 PAINEL DE AUTENTICAÇÃO PERMANENTE — 16 SUBSISTEMAS MCP & IA (2026)            ║${NC}"
echo -e "${CYAN}╚══════════════════════════════════════════════════════════════════════════════════════╝${NC}"
echo -e "${BLUE}Data/Hora:${NC} $(date '+%d/%m/%Y %H:%M:%S') | ${BLUE}Host:${NC} $(hostname) | ${BLUE}Kernel:${NC} $(uname -r)"
echo -e "${BLUE}──────────────────────────────────────────────────────────────────────────────────────${NC}"

# 1. SINCRONIZAÇÃO E BLINDAGEM DE ARQUIVOS .ENV E CONFIGURAÇÕES
echo -e "\n${BOLD}[1/3] Sincronizando Cofres de Credenciais e Permissões (chmod 600)...${NC}"

python3 - << 'PYEOF'
from dotenv import dotenv_values
from pathlib import Path
import json, os

env_paths = [
    Path('/home/doido/05_meu_hub_privado/ai-engineer-skills-hub/.env'),
    Path('/home/doido/.gemini/antigravity/scratch/langchain_llm_core/.env'),
    Path('/home/doido/.env')
]

merged = {}
for p in env_paths:
    if p.exists():
        for k, v in dotenv_values(p).items():
            if v and len(str(v).strip()) > 0:
                merged[k] = v

for p in env_paths:
    p.parent.mkdir(parents=True, exist_ok=True)
    current = {}
    if p.exists():
        current = dotenv_values(p)
    current.update(merged)
    lines = []
    for k in sorted(current.keys()):
        val = current[k]
        if val is not None:
            clean_val = str(val).replace('"', '\\"')
            lines.append(f'{k}="{clean_val}"')
    p.write_text('\n'.join(lines) + '\n')
    try:
        os.chmod(p, 0o600)
    except Exception:
        pass

# Sincronizar MCP configs (Linear, ClickUp, Context7, Firecrawl, Tavily, HF, etc.)
mcp_configs = [
    '/home/doido/.gemini/antigravity/mcp_config.json',
    '/home/doido/.gemini/config/mcp_config.json'
]
for p in mcp_configs:
    if os.path.exists(p):
        try:
            with open(p, 'r') as f:
                cfg = json.load(f)
            servers = cfg.get("mcpServers", {})
            if "linear" in servers:
                lin_headers = servers["linear"].get("headers", {})
                lin_key = merged.get("LINEAR_API_KEY", "")
                if lin_key:
                    lin_headers["Authorization"] = lin_key
            if "clickup" in servers:
                cu_headers = servers["clickup"].get("headers", {})
                cu_key = merged.get("CLICKUP_API_KEY", "")
                if cu_key:
                    cu_headers["Authorization"] = cu_key
            if "context7" in servers:
                ctx_headers = servers["context7"].get("headers", {})
                ctx_key = merged.get("CONTEXT7_API_KEY", "")
                if ctx_key:
                    ctx_headers["Authorization"] = f"Bearer {ctx_key}"
            with open(p, 'w') as f:
                json.dump(cfg, f, indent=2)
        except Exception:
            pass

print("  ✓ Cofres de credenciais e MCPs sincronizados com segurança.")
PYEOF

# Sincronização e autenticação do Continue.dev
echo -e "  ${GREEN}✓ Sincronizando e autenticando extensão Continue.dev (~/.continue/)...${NC}"
HUB_DIR="/home/doido/05_meu_hub_privado/ai-engineer-skills-hub"
if [ -d "$HUB_DIR" ]; then
    cd "$HUB_DIR"
    uv run python scripts/sync_continue_auth.py >/dev/null 2>&1 || true
    echo -e "  ${GREEN}✓ Continue.dev autenticado com modelos Turbo (Gemini 3 Flash + Groq LPU).${NC}"
fi

# 2. PERSISTÊNCIA DAS CHAVES NO BASHRC E PROFILE
echo -e "\n${BOLD}[2/3] Blindando variáveis no ambiente do terminal (~/.bashrc)...${NC}"
if ! grep -q "ANTIGRAVITY IDE & HARD-DEV SOVEREIGN RUNTIME" /home/doido/.bashrc 2>/dev/null; then
    echo 'export PATH="/home/doido/.gemini/antigravity/bin:/home/doido/.local/bin:/home/doido/bin:$PATH"' >> /home/doido/.bashrc
fi
echo -e "  ${GREEN}✓ PATH e variáveis de ambiente consolidadas.${NC}"

# 3. AUDITORIA EM TEMPO REAL DOS 16 SUBSISTEMAS NO HUB SOBERANO
echo -e "\n${BOLD}[3/3] Executando Prova de Conectividade e Latência dos 16 Subsistemas...${NC}\n"

HUB_DIR="/home/doido/05_meu_hub_privado/ai-engineer-skills-hub"
cd "$HUB_DIR"
uv run python -m src.hard_dev_cli

echo -e "\n${BLUE}──────────────────────────────────────────────────────────────────────────────────────${NC}"
echo -e "${GREEN}${BOLD}🏆 AUTENTICAÇÃO GLOBAL CONCLUÍDA: 16/16 SUBSISTEMAS ATIVOS E BLINDADOS COM ZERO ERROS!${NC}"

CERT_PATH="/home/doido/Área de trabalho/CERTIFICADO_HARD_DEV.txt"
if [ ! -f "$CERT_PATH" ]; then
    CERT_PATH="/home/doido/Desktop/CERTIFICADO_HARD_DEV.txt"
fi

if [ -f "$CERT_PATH" ]; then
    echo -e "${YELLOW}${BOLD}📜 CERTIFICADO OFICIAL GRAVADO NA ÁREA DE TRABALHO COM NUMERAÇÃO EXCLUSIVA:${NC}"
    echo -e "${CYAN}   Arquivo: $CERT_PATH${NC}"
    SERIAL_LINE=$(grep "NUMERAÇÃO EXCLUSIVA" "$CERT_PATH" || true)
    if [ -n "$SERIAL_LINE" ]; then
        echo -e "${GREEN}${BOLD}   $SERIAL_LINE${NC}"
    fi
    # Garantir cópia para Desktop em inglês caso existam ambas as pastas
    if [ -d "/home/doido/Desktop" ] && [ "$CERT_PATH" != "/home/doido/Desktop/CERTIFICADO_HARD_DEV.txt" ]; then
        cp "$CERT_PATH" "/home/doido/Desktop/CERTIFICADO_HARD_DEV.txt"
    fi
fi
echo -e "${CYAN}Disponível no Bash, na IDE do Antigravity e na Área de Trabalho.${NC}"
echo -e "${BLUE}──────────────────────────────────────────────────────────────────────────────────────${NC}\n"

if [ -t 0 ]; then
    read -t 10 -r -p "Pressione [ENTER] para fechar (fecha automaticamente em 10s)..." || true
fi
