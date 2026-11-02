#!/usr/bin/env bash
# ==============================================================================
# 🚀 EXECUTOR SOBERANO: PYTHON DUNDER MASTERY 2026
# Hub: 05_meu_hub_privado/ai-engineer-skills-hub
# ==============================================================================

set -euo pipefail

PROJECT_DIR="/home/doido/python_dunder_mastery"
HUB_DIR="/home/doido/05_meu_hub_privado/ai-engineer-skills-hub"

cd "$PROJECT_DIR"

if [[ -d "$HUB_DIR/.venv" ]]; then
    source "$HUB_DIR/.venv/bin/activate"
    export PYTHONPATH="$HUB_DIR/libs/sorcerer-core/src:$HUB_DIR/libs/extreme-stealth-crawl/src:$HUB_DIR/libs/gemini-tank-core/src:$HUB_DIR/libs/tri-engine-router/src:$HUB_DIR/libs/ai-repo-scraper/src:$HUB_DIR/libs/auth-sentinel/src:$HUB_DIR/libs/sovereign-voice/src:$PROJECT_DIR"
fi

exec python3 "$PROJECT_DIR/main.py" "$@"
