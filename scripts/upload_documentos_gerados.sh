#!/usr/bin/env bash
# ==============================================================================
# ☁️ UPLOAD SOBERANO DE DOCUMENTOS & POCS — GOOGLE DRIVE 5TB (mkfgemini@gmail.com)
# ==============================================================================
set -euo pipefail

HUB_DIR="/home/doido/05_meu_hub_privado/ai-engineer-skills-hub"
DEST_DOCS="gdrive:BACKUP_TOTAL_WORKSTATION/DOCUMENTOS_E_POCS_CRIADOS"
DEST_HUB="gdrive:BACKUP_TOTAL_WORKSTATION/05_meu_hub_privado"
TIMESTAMP=$(date '+%Y-%m-%d %H:%M:%S')

GREEN='\033[1;32m'
CYAN='\033[1;36m'
YELLOW='\033[1;33m'
BOLD='\033[1m'
NC='\033[0m'

echo -e "${CYAN}╔════════════════════════════════════════════════════════════════════════════╗${NC}"
echo -e "${CYAN}║     ☁️  UPLOAD SOBERANO DE DOCUMENTOS & POCS -> GOOGLE DRIVE 5TB           ║${NC}"
echo -e "${CYAN}║     Conta: mkfgemini@gmail.com | Destino: $DEST_DOCS ║${NC}"
echo -e "${CYAN}╚════════════════════════════════════════════════════════════════════════════╝${NC}"

RCLONE_FLAGS=(
    --transfers=4
    --checkers=8
    --drive-chunk-size=32M
    --buffer-size=32M
    --tpslimit=10
    --drive-pacer-min-sleep=10ms
    --retries=5
    --low-level-retries=10
    --stats=3s
    --stats-one-line
    -v
)

# 1. Enviar PoCs e Arquiteturas Raspadas da Conversa
echo -e "\n${YELLOW}[1/5] Enviando PoCs Python e Módulos Scrapeados...${NC}"
rclone copy "$HUB_DIR/src/scraped_python" "$DEST_DOCS/scraped_python" "${RCLONE_FLAGS[@]}"
echo -e "${GREEN}✔ PoCs Python sincronizados no Drive!${NC}"

# 2. Enviar Prompts Forenses L9 e Referências Extraídas
echo -e "\n${YELLOW}[2/5] Enviando Prompts Forenses L9 e Arquivos de Referência...${NC}"
rclone copy "$HUB_DIR/prompts" "$DEST_DOCS/prompts" "${RCLONE_FLAGS[@]}"
rclone copy "$HUB_DIR/reference" "$DEST_DOCS/reference" "${RCLONE_FLAGS[@]}"
echo -e "${GREEN}✔ Prompts e Referências sincronizados no Drive!${NC}"

# 3. Enviar Certificados Criptográficos e Relatórios
echo -e "\n${YELLOW}[3/5] Enviando Certificados Criptográficos e Relatórios Hard Dev...${NC}"
rclone copy "$HUB_DIR" "$DEST_DOCS/certificados" \
    --include "CERTIFICADO_*.txt" \
    --include "CERTIFICADO_*.md" \
    --include "CERTIFICADO_*.json" \
    --include "RELATORIO_*.txt" \
    "${RCLONE_FLAGS[@]}"
echo -e "${GREEN}✔ Certificados enviados para o Drive!${NC}"

# 4. Enviar Artigos, Currículos e Documentos do Desktop / Downloads
echo -e "\n${YELLOW}[4/5] Enviando Artigos LinkedIn, Currículos ATS e Subtítulos...${NC}"
rclone copy "/home/doido/Desktop" "$DEST_DOCS/desktop_documentos" \
    --include "*.pdf" \
    --include "*.md" \
    --include "*.srt" \
    --include "*.ass" \
    --include "*.json" \
    "${RCLONE_FLAGS[@]}"
rclone copy "/home/doido/Downloads" "$DEST_DOCS/downloads_documentos" \
    --include "*.pdf" \
    --include "*.srt" \
    --include "*.ass" \
    --include "*.json" \
    "${RCLONE_FLAGS[@]}"
echo -e "${GREEN}✔ Documentos de Desktop e Downloads sincronizados!${NC}"

# 5. Sincronizar Hub de Engenharia Completo (Sem bloat de cache/venv)
echo -e "\n${YELLOW}[5/5] Sincronizando Estrutura Completa do Hub de Engenharia...${NC}"
rclone copy "$HUB_DIR" "$DEST_HUB" \
    --exclude ".git/**" \
    --exclude ".venv/**" \
    --exclude "__pycache__/**" \
    --exclude "node_modules/**" \
    --exclude "*.tmp" \
    --exclude "*.log" \
    "${RCLONE_FLAGS[@]}"
echo -e "${GREEN}✔ Hub de Engenharia sincronizado 100% no Google Drive!${NC}"

echo -e "\n${CYAN}════════════════════════════════════════════════════════════════════════════${NC}"
echo -e "${GREEN}✔ TODOS OS DOCUMENTOS E POCS FORAM ENVIADOS PARA A CONTA:${NC}"
echo -e "${BOLD}  mkfgemini@gmail.com${NC} em ${CYAN}$DEST_DOCS${NC}"
echo -e "${CYAN}════════════════════════════════════════════════════════════════════════════${NC}"

