#!/usr/bin/env bash
# ==============================================================================
# HARD DEV SOBERANO — PIPELINE MESTRE DE OFFLOAD & FAXINA DE DISCOS
# MODO: PC 100% STATELESS / HARD DEV PURO (5TB GOOGLE DRIVE: mkfgemini@gmail.com)
#
# REGRA DE SEGURANÇA DE DADOS:
# Nenhum arquivo local é apagado sem que "rclone check" confirme, por hash,
# que a cópia remota existe e está íntegra. Se a verificação falhar, o
# diretório é preservado e o relatório registra a falha.
# Use OFFLOAD_DRY_RUN=1 para simular a faxina sem remover nada.
# ==============================================================================
set -euo pipefail

DEST_ROOT="gdrive:BACKUP_TOTAL_WORKSTATION"
LOG_FILE="/home/doido/hard_dev_offload_$(date +%Y%m%d_%H%M%S).log"
CERT_FILE="/home/doido/05_meu_hub_privado/ai-engineer-skills-hub/RELATORIO_HARD_DEV_DISCOS_LIMPOS.txt"
DRY_RUN="${OFFLOAD_DRY_RUN:-0}"

echo "================================================================================"
echo " [⚡] HARD DEV SOBERANO: OFFLOAD TOTAL PARA O GOOGLE DRIVE (5TB)"
echo " [>] Conta Alvo: mkfgemini@gmail.com"
echo " [>] Destino Remoto: $DEST_ROOT"
echo " [>] Início: $(date '+%Y-%m-%d %H:%M:%S')"
if [ "$DRY_RUN" = "1" ]; then
    echo " [>] MODO SIMULAÇÃO (OFFLOAD_DRY_RUN=1): nada será apagado"
fi
echo "================================================================================"

exec > >(tee -a "$LOG_FILE") 2>&1

# Flags otimizadas para alto throughput e estabilidade no Google Drive API
RCLONE_FLAGS=(
    --transfers=8
    --checkers=16
    --drive-chunk-size=128M
    --buffer-size=64M
    --drive-upload-cutoff=128M
    --fast-list
    --stats=5s
    --stats-one-line
    -v
)

# Registro de verificações (preenchido pelas funções de faxina)
VERIFY_REPORT=""
PURGE_ALL_VERIFIED=1

# ------------------------------------------------------------------------------
# verify_remote_copy <dir_local> <dir_remoto> [filtros rclone...]
# Compara local x remoto por hash. Retorna 0 somente se tudo conferir.
# ------------------------------------------------------------------------------
verify_remote_copy() {
    local local_dir="$1"; shift
    local remote_dir="$1"; shift

    echo " [>] Verificando por hash: '$local_dir' -> '$remote_dir'"
    if rclone check "$local_dir" "$remote_dir" --one-way --fast-list "$@"; then
        echo " [✔] Verificação OK: todos os arquivos existem no Drive com hash idêntico."
        VERIFY_REPORT+="[OK]    $local_dir -> $remote_dir (hash conferido)"$'\n'
        return 0
    fi

    echo " [✖] VERIFICAÇÃO FALHOU em '$local_dir'. NADA será apagado aqui."
    VERIFY_REPORT+="[FALHA] $local_dir -> $remote_dir (divergencia ou arquivo ausente; preservado)"$'\n'
    PURGE_ALL_VERIFIED=0
    return 1
}

# ------------------------------------------------------------------------------
# purge_media_if_verified <dir_local> <dir_remoto>
# Apaga mp4/mkv/avi do diretório SOMENTE se a cópia remota foi conferida.
# ------------------------------------------------------------------------------
purge_media_if_verified() {
    local local_dir="$1"
    local remote_dir="$2"

    [ -d "$local_dir" ] || return 0

    if ! verify_remote_copy "$local_dir" "$remote_dir" \
        --include "*.mp4" --include "*.mkv" --include "*.avi"; then
        return 0
    fi

    if [ "$DRY_RUN" = "1" ]; then
        echo " [i] SIMULAÇÃO: arquivos que seriam removidos de '$local_dir':"
        find "$local_dir" -maxdepth 1 -type f \
            \( -iname '*.mp4' -o -iname '*.mkv' -o -iname '*.avi' \) -print
        return 0
    fi

    echo " [>] Removendo mídias locais já conferidas em '$local_dir'..."
    find "$local_dir" -maxdepth 1 -type f \
        \( -iname '*.mp4' -o -iname '*.mkv' -o -iname '*.avi' \) -delete
}

# ------------------------------------------------------------------------------
# purge_dir_if_verified <dir_local> <dir_remoto>
# Zera o conteúdo do diretório SOMENTE se a cópia remota foi conferida.
# ------------------------------------------------------------------------------
purge_dir_if_verified() {
    local local_dir="$1"
    local remote_dir="$2"

    [ -d "$local_dir" ] || return 0

    if ! verify_remote_copy "$local_dir" "$remote_dir"; then
        return 0
    fi

    if [ "$DRY_RUN" = "1" ]; then
        echo " [i] SIMULAÇÃO: o conteúdo de '$local_dir' seria removido."
        return 0
    fi

    echo " [>] Zerando '$local_dir' (cópia remota conferida)..."
    find "$local_dir" -mindepth 1 -delete
}

# 0. ESTADO INICIAL DOS DISCOS
echo -e "\n--- [0/6] AUDITORIA INICIAL DE ARMAZENAMENTO ---"
df -h / /media/doido/DADOS
rclone about gdrive:

# 1. OFFLOAD DE DOWNLOADS (Arquivos pesados e mídias)
echo -e "\n--- [1/6] SINCRONIZANDO DOWNLOADS PARA A NUVEM ---"
if [ -d "/home/doido/Downloads" ]; then
    rclone copy "/home/doido/Downloads" "$DEST_ROOT/Downloads" "${RCLONE_FLAGS[@]}"
    echo " [✔] Downloads enviados (verificação por hash ocorre na etapa 6)."
fi

# 2. OFFLOAD DE DESKTOP & ÁREA DE TRABALHO
echo -e "\n--- [2/6] SINCRONIZANDO DESKTOP / ÁREA DE TRABALHO ---"
if [ -d "/home/doido/Desktop" ]; then
    rclone copy "/home/doido/Desktop" "$DEST_ROOT/Desktop" \
        --exclude "*.desktop" \
        --exclude "*.sh" \
        "${RCLONE_FLAGS[@]}"
    echo " [✔] Desktop enviado."
fi
if [ -d "/home/doido/Área de trabalho" ]; then
    rclone copy "/home/doido/Área de trabalho" "$DEST_ROOT/Desktop" \
        --exclude "*.desktop" \
        --exclude "*.sh" \
        "${RCLONE_FLAGS[@]}"
    echo " [✔] Área de trabalho enviada."
fi

# 3. OFFLOAD DE PROJETOS E DADOS LOCAIS ESPECÍFICOS
echo -e "\n--- [3/6] SINCRONIZANDO PROJETOS AUXILIARES ---"
for proj in "/home/doido/python_dunder_mastery" "/home/doido/ventoy" "/home/doido/python_global_hub"; do
    if [ -d "$proj" ]; then
        bname=$(basename "$proj")
        echo " [>] Sincronizando $bname..."
        rclone copy "$proj" "$DEST_ROOT/PROJECTS/$bname" "${RCLONE_FLAGS[@]}"
    fi
done

# 4. OFFLOAD DE /media/doido/DADOS (Disco Secundário)
echo -e "\n--- [4/6] SINCRONIZANDO /media/doido/DADOS ---"
if [ -d "/media/doido/DADOS" ]; then
    rclone copy "/media/doido/DADOS" "$DEST_ROOT/DADOS" "${RCLONE_FLAGS[@]}"
    echo " [✔] /media/doido/DADOS enviado."
fi

# 5. SINCRONIZAÇÃO DO HUB DE SKILLS / ENGENHARIA (BACKUP NA NUVEM)
echo -e "\n--- [5/6] SINCRONIZANDO HUB PRIVADO DE ENGENHARIA ---"
rclone copy "/home/doido/05_meu_hub_privado" "$DEST_ROOT/05_meu_hub_privado" \
    --exclude ".git/**" \
    --exclude ".venv/**" \
    --exclude "__pycache__/**" \
    --exclude "node_modules/**" \
    "${RCLONE_FLAGS[@]}"
echo " [✔] Hub de engenharia sincronizado na nuvem!"

# 6. FAXINA SOBERANA & RECLAMAÇÃO DE ESPAÇO LOCAL ("HARD DEV CLEAN")
echo -e "\n--- [6/6] FAXINA COM VERIFICAÇÃO OBRIGATÓRIA DE INTEGRIDADE ---"

# 6.1 Mídias pesadas: apagadas somente se o hash remoto conferir
purge_media_if_verified "/home/doido/Downloads" "$DEST_ROOT/Downloads"
purge_media_if_verified "/home/doido/Desktop" "$DEST_ROOT/Desktop"
purge_media_if_verified "/home/doido/Área de trabalho" "$DEST_ROOT/Desktop"

# 6.2 Lixeira e Caches da Home (descartáveis, não exigem verificação)
if [ "$DRY_RUN" = "1" ]; then
    echo " [i] SIMULAÇÃO: lixeira e caches (~/.cache) seriam limpos."
else
    echo " [>] Esvaziando Lixeira local (~/.local/share/Trash)..."
    rm -rf /home/doido/.local/share/Trash/* 2>/dev/null || true

    echo " [>] Purgando caches temporários (~/.cache)..."
    rm -rf /home/doido/.cache/thumbnails/* 2>/dev/null || true
    rm -rf /home/doido/.cache/google-chrome/* 2>/dev/null || true
    rm -rf /home/doido/.cache/pip/* 2>/dev/null || true
    rm -rf /home/doido/.cache/uv/* 2>/dev/null || true
fi

# 6.3 /media/doido/DADOS/05_SSD_OFFLOAD: apagar somente se conferido no Drive
purge_dir_if_verified "/media/doido/DADOS/05_SSD_OFFLOAD" "$DEST_ROOT/DADOS/05_SSD_OFFLOAD"

# 6.4 Limpeza de caches de pacotes (descartáveis)
if [ "$DRY_RUN" != "1" ]; then
    if command -v uv &> /dev/null; then
        uv cache clean 2>/dev/null || true
    fi
    if command -v npm &> /dev/null; then
        npm cache clean --force 2>/dev/null || true
    fi
fi

echo -e "\n================================================================================"
if [ "$PURGE_ALL_VERIFIED" = "1" ]; then
    echo " [✔] OFFLOAD CONCLUÍDO. Todas as remoções foram precedidas de verificação por hash."
    FINAL_STATUS="VERIFICADO: toda remoção local foi precedida de rclone check bem-sucedido"
else
    echo " [⚠] OFFLOAD CONCLUÍDO COM RESSALVAS. Houve falha de verificação;"
    echo "     os diretórios afetados foram PRESERVADOS. Veja o relatório abaixo."
    FINAL_STATUS="COM RESSALVAS: houve falha de verificacao; diretorios afetados preservados"
fi
echo "================================================================================"
df -h / /media/doido/DADOS
rclone about gdrive:

# Relatório (sem selo de "zero erros": reporta o resultado real da verificação)
cat <<EOF > "$CERT_FILE"
================================================================================
 RELATÓRIO DE OFFLOAD & FAXINA — HARD DEV STATELESS
================================================================================
Data/Hora: $(date '+%Y-%m-%d %H:%M:%S')
Conta Cloud: mkfgemini@gmail.com
Destino: $DEST_ROOT
Modo: $( [ "$DRY_RUN" = "1" ] && echo "SIMULACAO (nada removido)" || echo "EXECUCAO" )
Log completo: $LOG_FILE

RESULTADO DA VERIFICAÇÃO DE INTEGRIDADE:
$FINAL_STATUS

DETALHE POR DIRETÓRIO (rclone check, comparação por hash):
${VERIFY_REPORT:-nenhuma verificacao executada}

ESTADO ATUAL DOS DISCOS LOCAIS:
$(df -h / /media/doido/DADOS)

CAPACIDADE NO GOOGLE DRIVE:
$(rclone about gdrive:)

DIRETÓRIOS ENVIADOS PARA A NUVEM:
- Downloads/ -> $DEST_ROOT/Downloads
- Desktop/ & Área de trabalho/ -> $DEST_ROOT/Desktop
- /media/doido/DADOS -> $DEST_ROOT/DADOS
- Projetos auxiliares -> $DEST_ROOT/PROJECTS
- Hub Privado -> $DEST_ROOT/05_meu_hub_privado

OBSERVAÇÃO: este relatório descreve o que o script verificou nesta execução.
Ele não é um atestado de ausência de erros em todo o sistema.
================================================================================
EOF

echo -e "\n[✔] Relatório gerado em: $CERT_FILE"
