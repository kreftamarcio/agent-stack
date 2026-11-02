#!/usr/bin/env bash
# ==============================================================================
# ⚡ TURBO BASH — O SCRIPT DEFINITIVO DE HIPER-VELOCIDADE & SUITE DE IA (2026)
# Ativação Extrema: VS Code, Antigravity, Wi-Fi 2G + Cabo Gigabit, Cloudflare
# ==============================================================================
set -euo pipefail

HUB_DIR="/home/doido/05_meu_hub_privado/ai-engineer-skills-hub"

if [[ ! -d "$HUB_DIR" ]]; then
    echo "❌ Erro: Diretório do hub não encontrado em $HUB_DIR" >&2
    exit 1
fi

cd "$HUB_DIR"

echo "⚡ [TURBO BASH] 1. Ativando conexões de rede (Cabo + Wi-Fi 2G)..."
# Assegurar conexão do Wi-Fi 2G no NetworkManager
sudo nmcli device set wlan0 managed yes 2>/dev/null || true
if ! nmcli device status | grep -q "wlan0.*conectado.*RU_2G"; then
    sudo nmcli connection up RU_2G 2>/dev/null || sudo nmcli device wifi connect "RU_2G" password "@@##112233Ma" ifname wlan0 2>/dev/null || true
fi

echo "⚡ [TURBO BASH] 2. Otimizando túnel e estação Cloudflare mais rápida..."
# Assegurar Cloudflare WARP conectado
warp-cli connect 2>/dev/null || true

# Injetar parâmetros de ultra-baixa latência no kernel
if [[ -f "/etc/sysctl.d/99-hyper-turbo.conf" ]]; then
    sudo sysctl -p /etc/sysctl.d/99-hyper-turbo.conf >/dev/null 2>&1 || true
fi

# RPS nas 12 threads da CPU (mask fff) para Cabo e Wi-Fi
for q in /sys/class/net/enp4s0/queues/rx-*/rps_cpus; do
    [ -f "$q" ] && echo "fff" | sudo tee "$q" >/dev/null 2>&1 || true
done
for q in /sys/class/net/wlan0/queues/rx-*/rps_cpus; do
    [ -f "$q" ] && echo "fff" | sudo tee "$q" >/dev/null 2>&1 || true
done

# Filas de transmissão maximizadas
sudo ip link set enp4s0 txqueuelen 10000 2>/dev/null || true
sudo ip link set wlan0 txqueuelen 5000 2>/dev/null || true

# Forçar Rota Híbrida Multipath ECMP (Cabo 2 : 1 Wi-Fi 2G)
sudo ip route replace default scope global \
  nexthop via 192.168.0.1 dev enp4s0 weight 2 \
  nexthop via 192.168.0.1 dev wlan0 weight 1 2>/dev/null || true

echo "⚡ [TURBO BASH] 3. Sincronizando autenticações nas 2 IDEs (VS Code & Antigravity)..."
# Sincronizar VS Code (.vscode/mcp.json e Continue.dev)
uv run python scripts/sync_continue_auth.py >/dev/null 2>&1 || true

# Sincronizar Antigravity IDE (mcp_config.json)
python3 -c "
import json
for path in ['/home/doido/.gemini/antigravity/mcp_config.json', '/home/doido/.gemini/config/mcp_config.json']:
    try:
        with open(path, 'r') as f:
            cfg = json.load(f)
        cfg.setdefault('mcpServers', {})['cloudflare'] = {
            'command': '/home/doido/05_meu_hub_privado/ai-engineer-skills-hub/src/mcp_cloudflare.py',
            'args': [],
            'env': {
                'CLOUDFLARE_ACCOUNT_ID': '58b6fc72dfa3a2056aa772f81e31f871',
                'CLOUDFLARE_API_TOKEN': os.getenv("CLOUDFLARE_API_TOKEN", ""),
                'CLOUDFLARE_R2_ACCESS_KEY_ID': os.getenv("CLOUDFLARE_R2_ACCESS_KEY_ID", ""),
                'CLOUDFLARE_R2_SECRET_ACCESS_KEY': os.getenv("CLOUDFLARE_R2_SECRET_ACCESS_KEY", "")
            },
            'disabled': False
        }
        with open(path, 'w') as f:
            json.dump(cfg, f, indent=2)
    except Exception:
        pass
" 2>/dev/null || true

echo "⚡ [TURBO BASH] 4. Executando auditoria soberana dos 20 subsistemas e emitindo selo..."
exec uv run python -m src.turbo_bash_engine "$@"
