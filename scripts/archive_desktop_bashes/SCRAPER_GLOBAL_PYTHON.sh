#!/usr/bin/env bash
# ==============================================================================
# 🚀 DISPARADOR SOBERANO: RASPAGEM PLANETÁRIA DE PYTHON (TERRA, ESPAÇO & MARTE)
# Workstation: doido | Hub Central: 05_meu_hub_privado/ai-engineer-skills-hub
# ==============================================================================

set -eo pipefail

# Garante abertura em terminal gráfico com geometria expansiva se clicado na Área de Trabalho
if [ ! -t 0 ] && [ ! -t 1 ] && [ -n "$DISPLAY" ]; then
    if command -v xfce4-terminal >/dev/null 2>&1; then
        exec xfce4-terminal --title="🪐 RASPAGEM PLANETÁRIA: PYTHON EM MARTE, ESPAÇO E TERRA" --geometry=125x38 --hold -e "bash \"$0\""
    elif command -v x-terminal-emulator >/dev/null 2>&1; then
        exec x-terminal-emulator -e "bash \"$0\""
    fi
fi

HUB_DIR="/home/doido/05_meu_hub_privado/ai-engineer-skills-hub"

if [[ ! -d "$HUB_DIR" ]]; then
    echo "❌ Erro: Diretório $HUB_DIR não encontrado." >&2
    exit 1
fi

cd "$HUB_DIR"

# Ativar virtualenv e PYTHONPATH com as 7 bibliotecas soberanas
source .venv/bin/activate
export PYTHONPATH="$HUB_DIR/libs/sorcerer-core/src:$HUB_DIR/libs/extreme-stealth-crawl/src:$HUB_DIR/libs/gemini-tank-core/src:$HUB_DIR/libs/tri-engine-router/src:$HUB_DIR/libs/ai-repo-scraper/src:$HUB_DIR/libs/auth-sentinel/src:$HUB_DIR/libs/sovereign-voice/src:${PYTHONPATH:-}"
export TURBO_MODE="1"
export ANTIGRAVITY_IDE="1"

# Executar a raspagem planetária
python scripts/planetary_python_scraper.py "$@"

