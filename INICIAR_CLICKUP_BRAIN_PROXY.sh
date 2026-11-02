#!/usr/bin/env bash
# ==============================================================================
# ⚡ SOVEREIGN CLICKUP BRAIN OPENAI PROXY (CONTINUE.DEV & ANTIGRAVITY BRIDGE)
# Port: 8123 | Channel: 2kzn1z2c-2378 (ASK_AI) | Bot: -4 (ClickUp Brain)
# ==============================================================================
set -euo pipefail

HUB_DIR="/home/doido/05_meu_hub_privado/ai-engineer-skills-hub"
VENV_PYTHON="$HUB_DIR/.venv/bin/python"
SCRIPT="$HUB_DIR/src/clickup_brain_proxy.py"
PORT=8123

echo "⚡ [CLICKUP BRAIN] Iniciando Proxy Soberano OpenAI..."
echo "  • Endpoint : http://127.0.0.1:$PORT/v1"
echo "  • Modelos  : clickup-brain-opus, clickup-brain-claude, clickup-brain-sota"
echo "  • Target   : ClickUp ASK_AI Channel (2kzn1z2c-2378)"

# Se já houver processo rodando na porta 8123, mata antes
PID=$(lsof -ti :$PORT 2>/dev/null || true)
if [ -n "$PID" ]; then
    echo "  ⚠️ Matando processo anterior na porta $PORT (PID $PID)..."
    kill -9 "$PID" || true
    sleep 1
fi

exec "$VENV_PYTHON" "$SCRIPT"

