#!/usr/bin/env bash
# ==============================================================================
# Q1 Agent Stack — Script de Bootstrap e Deploy em VPS / VM Free Tier (OCI / GCP)
# ==============================================================================
set -euo pipefail

echo "=================================================================="
echo "🚀 Iniciando Deploy Autônomo do Q1 Agent Stack (Free Tier VPS)"
echo "=================================================================="

# 1. Detecta Arquitetura
ARCH=$(uname -m)
echo "ℹ️ Arquitetura detectada: ${ARCH}"
if [[ "${ARCH}" == "aarch64" || "${ARCH}" == "arm64" ]]; then
    echo "✅ Suporte verificado para Oracle Cloud Ampere A1 (ARM64)"
else
    echo "✅ Suporte verificado para arquitetura x86_64 / AMD64"
fi

# 2. Instala Docker se ausente
if ! command -v docker &> /dev/null; then
    echo "📦 Instalando Docker Engine..."
    curl -fsSL https://get.docker.com -o get-docker.sh
    sh get-docker.sh
    rm -f get-docker.sh
    sudo usermod -aG docker "$USER" || true
    echo "✅ Docker instalado com sucesso!"
else
    echo "✅ Docker já instalado: $(docker --version)"
fi

# 3. Garante Docker Compose
if ! docker compose version &> /dev/null; then
    echo "📦 Instalando docker-compose plugin..."
    sudo apt-get update -y && sudo apt-get install -y docker-compose-plugin || true
fi

# 4. Configuração de Variáveis de Ambiente
if [ ! -f .env ]; then
    if [ -f .env.example ]; then
        echo "⚙️ Criando .env a partir de .env.example..."
        cp .env.example .env
        echo "⚠️ ATENÇÃO: Configure suas chaves no arquivo .env antes de rodar os agentes em produção."
    else
        echo "❌ Arquivo .env.example não encontrado!"
        exit 1
    fi
else
    echo "✅ Arquivo .env já existe."
fi

# 5. Build e Deploy via Docker Compose
echo "🔨 Construindo containers e iniciando serviços..."
docker compose build --pull
docker compose up -d

echo ""
echo "=================================================================="
echo "🎉 Q1 Agent Stack Deploy Concluído com Sucesso!"
echo "=================================================================="
echo "Status dos containers:"
docker compose ps
echo ""
echo "Para visualizar logs em tempo real:"
echo "  docker compose logs -f q1-core"
echo ""
echo "Para conectar com o Cloudflare Tunnel:"
echo "  cloudflared tunnel run --token SEU_TOKEN"
echo "=================================================================="
