#!/usr/bin/env bash
# ==============================================================================
# Enterprise System Telemetry, Security Audit & Automation Suite (ESTSA)
# Arquitetura: POSIX/Linux Enterprise Shell Scripting (2026)
# Compatibilidade: Debian/Ubuntu/Mint, RHEL/Rocky/Fedora, Arch Linux, Alpine
# ==============================================================================

set -Eeuo pipefail
IFS=$'\n\t'

# ------------------------------------------------------------------------------
# 1. CONSTANTES GLOBAIS E CONFIGURAÇÃO
# ------------------------------------------------------------------------------
readonly SCRIPT_NAME="$(basename "$0")"
readonly SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd -P)"
readonly SCRIPT_PID="$$"
readonly TIMESTAMP_UTC="$(date -u +"%Y-%m-%dT%H:%M:%SZ")"
readonly TIMESTAMP_HUMAN="$(date +"%Y-%m-%d_%H-%M-%S")"

# Diretórios de Runtime
readonly BASE_VAR_DIR="/tmp/estsa_workspace"
readonly LOG_DIR="${BASE_VAR_DIR}/logs"
readonly AUDIT_DIR="${BASE_VAR_DIR}/audit"
readonly REPORT_DIR="${BASE_VAR_DIR}/reports"
readonly LOG_FILE="${LOG_DIR}/execution_${TIMESTAMP_HUMAN}_pid${SCRIPT_PID}.log"
readonly JSON_OUTPUT="${REPORT_DIR}/system_audit_${TIMESTAMP_HUMAN}.json"

# Cores ANSI para Terminal Interativo
if [[ -t 1 ]]; then
    readonly C_RESET='\033[0m'
    readonly C_RED='\033[0;31m'
    readonly C_GREEN='\033[0;32m'
    readonly C_YELLOW='\033[0;33m'
    readonly C_BLUE='\033[0;34m'
    readonly C_MAGENTA='\033[0;35m'
    readonly C_CYAN='\033[0;36m'
    readonly C_BOLD='\033[1m'
else
    readonly C_RESET=''
    readonly C_RED=''
    readonly C_GREEN=''
    readonly C_YELLOW=''
    readonly C_BLUE=''
    readonly C_MAGENTA=''
    readonly C_CYAN=''
    readonly C_BOLD=''
fi

# Flags de Execução Padrão
FLAG_DRY_RUN=false
FLAG_VERBOSE=false
FLAG_BENCHMARK=false
FLAG_SECURITY_SCAN=false
FLAG_JSON_EXPORT=false

# ------------------------------------------------------------------------------
# 2. MOTOR DE LOGS E GESTÃO DE ERROS
# ------------------------------------------------------------------------------
_log() {
    local level="$1"
    local color="$2"
    shift 2
    local message="$*"
    local log_entry="[$(date -u +"%Y-%m-%d %H:%M:%S UTC")] [${level}] [PID:${SCRIPT_PID}] ${message}"
    
    if [[ "${FLAG_VERBOSE}" == true || "${level}" == "INFO" || "${level}" == "ERROR" || "${level}" == "SUCCESS" || "${level}" == "WARN" ]]; then
        printf "%b%s%b\n" "${color}" "${log_entry}" "${C_RESET}" >&2
    fi

    if [[ -d "${LOG_DIR}" ]]; then
        echo "${log_entry}" >> "${LOG_FILE}"
    fi
}

log_info()    { _log "INFO"    "${C_BLUE}"   "$*"; }
log_success() { _log "SUCCESS" "${C_GREEN}"  "$*"; }
log_warn()    { _log "WARN"    "${C_YELLOW}" "$*"; }
log_error()   { _log "ERROR"   "${C_RED}"    "$*"; }
log_debug()   { [[ "${FLAG_VERBOSE}" == true ]] && _log "DEBUG" "${C_MAGENTA}" "$*" || true; }

cleanup_handler() {
    local exit_code=$?
    log_debug "Rotina de encerramento ativada (Exit Code: ${exit_code})."
    if [[ -d "${BASE_VAR_DIR}/tmp_proc" ]]; then
        rm -rf "${BASE_VAR_DIR}/tmp_proc"
    fi
    if [[ ${exit_code} -eq 0 ]]; then
        log_success "Operação concluída com sucesso."
    else
        log_error "Execução encerrada com código de retorno ${exit_code}."
    fi
    exit "${exit_code}"
}

error_handler() {
    local line_num="$1"
    local command="$2"
    log_error "Falha crítica na linha ${line_num}: comando '${command}' retornou erro."
}

trap 'cleanup_handler' EXIT
trap 'error_handler ${LINENO} "$BASH_COMMAND"' ERR

# ------------------------------------------------------------------------------
# 3. INTERFACE CLI E VALIDAÇÃO DE AMBIENTE
# ------------------------------------------------------------------------------
display_help() {
    cat << EOF
${C_BOLD}SUÍTE AVANÇADA DE AUDITORIA E TELEMETRIA DE SISTEMA (ESTSA 2026)${C_RESET}
Uso: ${SCRIPT_NAME} [OPÇÕES]

Opções:
  -b, --benchmark       Executa prova de carga sintética de I/O e CPU.
  -s, --security        Executa auditoria de permissões, sockets abertos e integridade.
  -j, --json            Gera saída consolidada estruturada em JSON.
  -v, --verbose         Habilita traces de depuração verbosa.
  -d, --dry-run         Executa o workflow em modo somente leitura.
  -h, --help            Exibe este painel de ajuda e sai.

Exemplo:
  ${SCRIPT_NAME} -s -b -j -v
EOF
}

init_workspace() {
    if [[ "${FLAG_DRY_RUN}" == false ]]; then
        mkdir -p "${LOG_DIR}" "${AUDIT_DIR}" "${REPORT_DIR}" "${BASE_VAR_DIR}/tmp_proc"
        touch "${LOG_FILE}"
    fi
    log_info "Workspace inicializado em ${BASE_VAR_DIR}"
}

# ------------------------------------------------------------------------------
# 4. COLETORES DE TELEMETRIA E AUDITORIA
# ------------------------------------------------------------------------------
collect_system_telemetry() {
    log_info "Coletando telemetria fundamental do host..."
    
    local os_name kernel_ver cpu_model cpu_cores ram_total ram_used disk_free
    os_name="$(grep -E '^PRETTY_NAME=' /etc/os-release | cut -d= -f2 | tr -d '\"' || uname -s)"
    kernel_ver="$(uname -r)"
    cpu_model="$(grep -m1 'model name' /proc/cpuinfo | cut -d: -f2 | xargs || echo 'Desconhecido')"
    cpu_cores="$(nproc)"
    ram_total="$(free -h | awk 'NR==2 {print $2}')"
    ram_used="$(free -h | awk 'NR==2 {print $3}')"
    disk_free="$(df -h / | awk 'NR==2 {print $4}')"

    log_success "Host: $(hostname) | SO: ${os_name} | Kernel: ${kernel_ver}"
    log_success "CPU: ${cpu_model} (${cpu_cores} núcleos)"
    log_success "RAM: ${ram_used} / ${ram_total} | Disco Livre (/): ${disk_free}"

    if command -v nvidia-smi >/dev/null 2>&1; then
        local gpu_info
        gpu_info="$(nvidia-smi --query-gpu=name,temperature.gpu,memory.used,memory.total --format=csv,noheader,nounits | head -n1 || true)"
        if [[ -n "${gpu_info}" ]]; then
            log_success "GPU: ${gpu_info}"
        fi
    fi
}

run_security_scan() {
    log_info "Executando varredura de segurança de rede e portas abertas..."
    if command -v ss >/dev/null 2>&1; then
        local listening_ports
        listening_ports="$(ss -tulpn 2>/dev/null | grep LISTEN | awk '{print $5}' | cut -d: -f2 | sort -un | tr '\n' ' ' || true)"
        log_info "Portas TCP em escuta: ${listening_ports:-Nenhuma}"
    fi
    
    log_info "Verificando permissões de diretórios críticos..."
    local ssh_perms
    if [[ -d "${HOME}/.ssh" ]]; then
        ssh_perms="$(stat -c "%a" "${HOME}/.ssh")"
        if [[ "${ssh_perms}" == "700" ]]; then
            log_success "Permissões de ~/.ssh: ${ssh_perms} (Seguro)"
        else
            log_warn "Permissões de ~/.ssh: ${ssh_perms} (Recomendado: 700)"
        fi
    fi
}

run_synthetic_benchmark() {
    log_info "Iniciando benchmark sintético rápido (CPU & SHA-256)..."
    local t0 t1 elapsed
    t0=$(date +%s%N)
    dd if=/dev/urandom bs=1M count=20 2>/dev/null | sha256sum >/dev/null
    t1=$(date +%s%N)
    elapsed=$(( (t1 - t0) / 1000000 ))
    log_success "Tempo de hash para 20MB de stream pseudoaleatório: ${elapsed} ms"
}

# ------------------------------------------------------------------------------
# 5. PARSER PRINCIPAL E CONTROLE
# ------------------------------------------------------------------------------
main() {
    while [[ $# -gt 0 ]]; do
        case "$1" in
            -b|--benchmark) FLAG_BENCHMARK=true; shift ;;
            -s|--security)  FLAG_SECURITY_SCAN=true; shift ;;
            -j|--json)      FLAG_JSON_EXPORT=true; shift ;;
            -v|--verbose)   FLAG_VERBOSE=true; shift ;;
            -d|--dry-run)   FLAG_DRY_RUN=true; shift ;;
            -h|--help)      display_help; exit 0 ;;
            *)              log_error "Argumento desconhecido: $1"; display_help; exit 1 ;;
        esac
    done

    init_workspace
    collect_system_telemetry

    if [[ "${FLAG_SECURITY_SCAN}" == true ]]; then
        run_security_scan
    fi

    if [[ "${FLAG_BENCHMARK}" == true ]]; then
        run_synthetic_benchmark
    fi
}

main "$@"
