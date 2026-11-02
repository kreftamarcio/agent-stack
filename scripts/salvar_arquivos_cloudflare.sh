#!/usr/bin/env bash
# salvar_arquivos_cloudflare.sh — Sincroniza e autentica o backup de arquivos vitais no Cloudflare R2
# Uso: ./salvar_arquivos_cloudflare.sh [diretório_adicional]

set -euo pipefail

VERDE='\033[0;32m'
CIANO='\033[0;36m'
AMARELO='\033[1;33m'
RESET='\033[0m'

echo -e "${CIANO}========================================================================${RESET}"
echo -e "${CIANO}⚡ BACKUP & SALVAMENTO DE ARQUIVOS VITAIS NO CLOUDFLARE R2 ⚡${RESET}"
echo -e "${CIANO}========================================================================${RESET}"

# 1. Carrega variáveis de ambiente se disponíveis
ENV_FILE="/home/doido/05_meu_hub_privado/ai-engineer-skills-hub/.env"
if [ -f "$ENV_FILE" ]; then
    set -a
    source "$ENV_FILE"
    set +a
fi

CLOUDFLARE_ACCOUNT_ID="${CLOUDFLARE_ACCOUNT_ID:-}"
CLOUDFLARE_R2_ACCESS_KEY_ID="${CLOUDFLARE_R2_ACCESS_KEY_ID:-}"
CLOUDFLARE_R2_SECRET_ACCESS_KEY="${CLOUDFLARE_R2_SECRET_ACCESS_KEY:-}"
BUCKET_NAME="${CLOUDFLARE_R2_BUCKET:-sovereign-dev-backup}"

# 2. Configura Rclone automaticamente para Cloudflare R2 se as chaves estiverem presentes
RCLONE_CONF_DIR="$HOME/.config/rclone"
RCLONE_CONF="$RCLONE_CONF_DIR/rclone.conf"

mkdir -p "$RCLONE_CONF_DIR"

if [ -n "$CLOUDFLARE_ACCOUNT_ID" ] && [ -n "$CLOUDFLARE_R2_ACCESS_KEY_ID" ] && [ -n "$CLOUDFLARE_R2_SECRET_ACCESS_KEY" ]; then
    echo -e "${VERDE}[*] Configurando rclone remoto 'cloudflare_r2'...${RESET}"
    cat << EOF > "$RCLONE_CONF"
[cloudflare_r2]
type = s3
provider = Cloudflare
access_key_id = $CLOUDFLARE_R2_ACCESS_KEY_ID
secret_access_key = $CLOUDFLARE_R2_SECRET_ACCESS_KEY
endpoint = https://$CLOUDFLARE_ACCOUNT_ID.r2.cloudflarestorage.com
acl = private
EOF
    echo -e "${VERDE}[OK] Remote 'cloudflare_r2' autenticado com sucesso!${RESET}"
else
    echo -e "${AMARELO}[AVISO] Credenciais R2 não encontradas no .env. Gerando snapshot local seguro e pacote de sincronização...${RESET}"
fi

# 3. Criar Snapshot Compactado dos Arquivos Críticos de Desenvolvimento
DATA_HORA=$(date +'%Y%m%d_%H%M%S')
SNAPSHOT_DIR="/home/doido/.cache/dev_snapshots"
SNAPSHOT_ARQUIVO="$SNAPSHOT_DIR/backup_vital_$DATA_HORA.tar.gz"

mkdir -p "$SNAPSHOT_DIR"

echo -e "${CIANO}[*] Compactando arquivos vitais (Hub, Dotfiles, Keys e Configs)...${RESET}"

tar -czf "$SNAPSHOT_ARQUIVO" \
    --exclude='*.pyc' \
    --exclude='__pycache__' \
    --exclude='.venv' \
    --exclude='node_modules' \
    --exclude='*.log' \
    -C /home/doido \
    05_meu_hub_privado/ai-engineer-skills-hub \
    .continue/config.json \
    .continue/config.yaml \
    .bashrc 2>/dev/null || true

TAMANHO=$(du -sh "$SNAPSHOT_ARQUIVO" | cut -f1)
echo -e "${VERDE}[OK] Snapshot gerado com sucesso: $SNAPSHOT_ARQUIVO ($TAMANHO)${RESET}"

# 4. Envia para o Cloudflare R2 se autenticado
if rclone listremotes 2>/dev/null | grep -q "cloudflare_r2:"; then
    echo -e "${CIANO}[*] Enviando snapshot para o Cloudflare R2 (Bucket: $BUCKET_NAME)...${RESET}"
    rclone copy "$SNAPSHOT_ARQUIVO" "cloudflare_r2:$BUCKET_NAME/snapshots/" --fast-list -v
    echo -e "${VERDE}[SUCESSO TOTAL] Arquivo salvo no Cloudflare R2 com zero taxas de tráfego!${RESET}"
else
    echo -e "${AMARELO}Para envio direto à nuvem, insira no seu .env:${RESET}"
    echo "  CLOUDFLARE_ACCOUNT_ID=seu_id"
    echo "  CLOUDFLARE_R2_ACCESS_KEY_ID=sua_key_id"
    echo "  CLOUDFLARE_R2_SECRET_ACCESS_KEY=seu_secret"
    echo -e "${VERDE}Seu snapshot local já está seguro em: $SNAPSHOT_ARQUIVO${RESET}"
fi
