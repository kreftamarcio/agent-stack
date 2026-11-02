#!/usr/bin/env bash
# ==============================================================================
# 🎯 START BIGTECH ATS RADAR SAAS (PORT 8099)
# Inicia o servidor FastAPI e abre o painel visual no navegador
# ==============================================================================
set -e

PORT=8099
URL="http://127.0.0.1:${PORT}"
PROJECT_DIR="/home/doido/05_meu_hub_privado/ai-engineer-skills-hub"
LOG_FILE="/tmp/ats_radar_saas.log"

cd "$PROJECT_DIR"

if ss -tulpn 2>/dev/null | grep -q ":${PORT} "; then
    echo "⚡ [ATS Radar] Servidor já está rodando em ${URL}"
else
    echo "🚀 [ATS Radar] Iniciando servidor FastAPI na porta ${PORT}..."
    nohup python3 -m uvicorn ats_sovereign_saas.app:app --host 127.0.0.1 --port ${PORT} > "$LOG_FILE" 2>&1 &
    
    # Aguarda o startup
    for i in {1..15}; do
        if ss -tulpn 2>/dev/null | grep -q ":${PORT} "; then
            echo "✅ [ATS Radar] Servidor online com sucesso!"
            break
        fi
        sleep 0.5
    done
fi

echo "🌐 [ATS Radar] Abrindo painel visual em ${URL}..."
if command -v google-chrome &>/dev/null; then
    google-chrome "$URL" >/dev/null 2>&1 &
elif command -v xdg-open &>/dev/null; then
    xdg-open "$URL" >/dev/null 2>&1 &
fi

echo "🎯 [ATS Radar] Pronto! Dashboard acessível em ${URL}"

