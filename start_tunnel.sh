#!/usr/bin/env bash
set -e

DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
cd "$DIR"

# Carrega as variáveis do .env se existir
if [ -f .env ]; then
  set -a
  source .env
  set +a
fi

TOKEN="${CLICKUP_API_TOKEN:-$CLICKUP_API_KEY}"

if [ -z "$TOKEN" ]; then
  echo "ERRO: Nem CLICKUP_API_TOKEN nem CLICKUP_API_KEY foram encontrados no ambiente ou no .env"
  exit 1
fi

PORT=8080

echo "==> Verificando se a porta $PORT está em uso..."
fuser -k ${PORT}/tcp 2>/dev/null || true
sleep 1

echo "==> Iniciando o Supergateway MCP (porta $PORT)..."
CLICKUP_API_TOKEN="$TOKEN" npx -y supergateway --port $PORT --stdio "npx -y clickup-mcp-server" > /tmp/supergateway.log 2>&1 &
GATEWAY_PID=$!
echo "Supergateway iniciado (PID: $GATEWAY_PID). Logs em /tmp/supergateway.log"

echo "==> Aguardando gateway local responder..."
for i in {1..15}; do
  if curl -s -m 1 http://127.0.0.1:$PORT/sse >/dev/null 2>&1 || [ $? -eq 28 ]; then
    echo "Gateway local respondendo com sucesso na porta $PORT!"
    break
  fi
  sleep 1
done

echo "==> Baixando cloudflared se não existir..."
if ! command -v cloudflared &> /dev/null && [ ! -f /tmp/cloudflared ]; then
  curl -sL https://github.com/cloudflare/cloudflared/releases/latest/download/cloudflared-linux-amd64 -o /tmp/cloudflared
  chmod +x /tmp/cloudflared
fi

CLOUDFLARED_BIN=$(command -v cloudflared || echo "/tmp/cloudflared")

echo "==> Iniciando Cloudflare Tunnel..."
$CLOUDFLARED_BIN tunnel --url http://127.0.0.1:$PORT > /tmp/cloudflared.log 2>&1 &
TUNNEL_PID=$!
echo "Cloudflare Tunnel iniciado (PID: $TUNNEL_PID). Logs em /tmp/cloudflared.log"

echo "==> Aguardando geração da URL pública..."
TUNNEL_URL=""
for i in {1..20}; do
  TUNNEL_URL=$(grep -o 'https://[-a-zA-Z0-9]*\.trycloudflare\.com' /tmp/cloudflared.log | head -n 1 || true)
  if [ -n "$TUNNEL_URL" ]; then
    break
  fi
  sleep 1
done

if [ -z "$TUNNEL_URL" ]; then
  echo "ERRO: Não foi possível obter a URL do Cloudflare Tunnel. Verifique /tmp/cloudflared.log:"
  cat /tmp/cloudflared.log | tail -n 20
  exit 1
fi

echo ""
echo "=========================================================="
echo " SERVIÇO MCP CLICKUP PRONTO PARA O CODERABBIT!"
echo "=========================================================="
echo " URL Pública SSE: $TUNNEL_URL/sse"
echo " Gateway Local:   http://127.0.0.1:$PORT/sse"
echo ""
echo " Cole no CodeRabbit:"
echo "   - Server URL: $TUNNEL_URL/sse"
echo "   - Authentication: None"
echo "   - Additional headers: {}"
echo "=========================================================="
echo "Para parar os serviços depois: kill $GATEWAY_PID $TUNNEL_PID"

# Mantém o processo vivo
wait $TUNNEL_PID $GATEWAY_PID
