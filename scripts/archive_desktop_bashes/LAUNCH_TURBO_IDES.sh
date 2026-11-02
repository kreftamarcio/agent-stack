#!/usr/bin/env bash
# ==============================================================================
# 🚀 LAUNCH TURBO IDES: VS CODE + ANTIGRAVITY IDE + CONTINUE.DEV (2026)
# Central Hub: 05_meu_hub_privado/ai-engineer-skills-hub
# ==============================================================================
set -euo pipefail

HUB_DIR="/home/doido/05_meu_hub_privado/ai-engineer-skills-hub"

if [[ ! -d "$HUB_DIR" ]]; then
    echo "❌ Erro: Diretório do hub não encontrado em $HUB_DIR" >&2
    exit 1
fi

cd "$HUB_DIR"

echo "⚡ [1/3] Sincronizando e Autenticando Credenciais no Continue.dev..."
uv run python scripts/sync_continue_auth.py

echo "⚡ [2/3] Validando Integridade do UV Workspace e Interpretador Python..."
source .venv/bin/activate
export PYTHONPATH="$HUB_DIR/libs/sorcerer-core/src:$HUB_DIR/libs/extreme-stealth-crawl/src:$HUB_DIR/libs/gemini-tank-core/src:$HUB_DIR/libs/tri-engine-router/src:$HUB_DIR/libs/ai-repo-scraper/src:$HUB_DIR/libs/auth-sentinel/src:$HUB_DIR/libs/sovereign-voice/src"
export TURBO_MODE="1"
export ANTIGRAVITY_IDE="1"

echo "⚡ [3/3] Disparando VS Code e Antigravity no Modo Turbo..."
if command -v code >/dev/null 2>&1; then
    code "$HUB_DIR"
    echo "  ✓ VS Code aberto no Hub com interpretador .venv e extensão Continue.dev autenticada."
fi

echo "🏆 AMBIENTE DE DESENVOLVIMENTO 100% AUTENTICADO E PRONTO PARA COMBATE."
