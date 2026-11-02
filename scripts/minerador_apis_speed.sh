#!/usr/bin/env bash

# Força padrão numérico internacional para evitar erros de vírgula/ponto no awk/sort
export LC_NUMERIC=C

# Cores para o terminal
VERDE='\033[0;32m'
CIANO='\033[0;36m'
AMARELO='\033[1;33m'
RESET='\033[0m'

mkdir -p ./apis_mineradas
ARQUIVO_LATENCIA="./apis_mineradas/ranking_latencia.txt"
ARQUIVO_DEV_APIS="./apis_mineradas/dev_apis_catalogo.tsv"
ARQUIVO_LLMS="./apis_mineradas/top_coder_apis.json"

echo -e "${CIANO}[1/3] Testando latência em paralelo dos motores de API mais rápidos do mundo...${RESET}"

# Lista de Endpoints Globais de Alta Performance (IA, Inferência LPU e Dev)
ENDPOINTS=(
    "Groq_LPU|https://api.groq.com/openai/v1/models"
    "Cerebras_Wafer|https://api.cerebras.ai/v1/models"
    "Cloudflare_Edge|https://api.cloudflare.com/client/v4/ips"
    "Fireworks_AI|https://api.fireworks.ai"
    "OpenRouter_Gateway|https://openrouter.ai/api/v1/models"
    "DeepSeek_Coder|https://api.deepseek.com"
    "Mistral_Codestral|https://api.mistral.ai"
    "Together_AI|https://api.together.xyz"
    "GitHub_API|https://api.github.com"
    "OpenAI_API|https://api.openai.com/v1/models"
    "Anthropic_API|https://api.anthropic.com"
)

# Função isolada para rodar em paralelo via xargs
testar_endpoint() {
    local item="$1"
    local nome="${item%%|*}"
    local url="${item##*|}"
    
    # Mede o tempo de conexão + TLS handshake (time_appconnect) e tempo total em segundos
    local resultado
    resultado=$(curl -o /dev/null -s -w "%{time_appconnect} %{time_total} %{http_code}" --connect-timeout 4 "$url")
    
    local tls_sec=$(echo "$resultado" | awk '{print $1}')
    local total_sec=$(echo "$resultado" | awk '{print $2}')
    local status=$(echo "$resultado" | awk '{print $3}')
    
    if [ "$status" = "000" ]; then
        printf "9999.9 ms\t[OFFLINE]\t%s\t%s\n" "$nome" "$url"
    else
        local total_ms=$(awk "BEGIN {printf \"%.1f\", $total_sec * 1000}")
        local tls_ms=$(awk "BEGIN {printf \"%.1f\", $tls_sec * 1000}")
        printf "%06.1f ms\t[TLS: %05.1f ms | HTTP %s]\t%-20s\t%s\n" "$total_ms" "$tls_ms" "$status" "$nome" "$url"
    fi
}
export -f testar_endpoint

# Dispara todos os testes simultaneamente (10 threads) e ordena do mais rápido para o mais lento
printf "%s\n" "${ENDPOINTS[@]}" | xargs -P 10 -I {} bash -c 'testar_endpoint "{}"' | sort -n > "$ARQUIVO_LATENCIA"

echo -e "${VERDE}=== TOP APIs MAIS RÁPIDAS NA SUA REDE ===${RESET}"
cat "$ARQUIVO_LATENCIA"
echo ""

# ------------------------------------------------------------------------------
echo -e "${CIANO}[2/3] Minerando catálogo global de APIs de Desenvolvimento (GitHub Public-APIs)...${RESET}"

curl -s "https://raw.githubusercontent.com/public-apis/public-apis/master/README.md" | \
    awk '/### Development/{flag=1; next} /### /{flag=0} flag' | \
    grep -E '^\| \[' | \
    sed -E 's/^\| \[([^]]+)\]\(([^)]+)\) \| ([^|]+) \| ([^|]+) \| ([^|]+) \| ([^|]+) \|/\1\t\2\t\3\tAuth:\4\tHTTPS:\5/' \
    > "$ARQUIVO_DEV_APIS"

TOTAL_DEV=$(wc -l < "$ARQUIVO_DEV_APIS" | tr -d ' ')
echo -e "${AMARELO}-> $TOTAL_DEV APIs de desenvolvimento extraídas para: $ARQUIVO_DEV_APIS${RESET}"
head -n 10 "$ARQUIVO_DEV_APIS" | column -t -s $'\t'
echo ""

# ------------------------------------------------------------------------------
echo -e "${CIANO}[3/3] Minerando especificações de APIs de Código em tempo real (OpenRouter Registry)...${RESET}"

if command -v jq &> /dev/null; then
    curl -s "https://openrouter.ai/api/v1/models" | \
        jq '[.data[] | select(.id | test("coder|codestral|claude|deepseek|llama-3.3|qwen"; "i")) | {id: .id, nome: .name, contexto_max: .context_length, preco_input_1M: (.pricing.prompt | tonumber * 1000000)} ] | sort_by(.contexto_max) | reverse | .[:15]' \
        > "$ARQUIVO_LLMS"
    
    echo -e "${AMARELO}-> Top 15 APIs de Modelos para IDE salvas em: $ARQUIVO_LLMS${RESET}"
    jq -r '.[] | "\(.id) | Contexto: \(.contexto_max) tokens"' "$ARQUIVO_LLMS" | head -n 8
else
    echo -e "${AMARELO}Aviso: Instale o 'jq' (sudo apt install jq / brew install jq) para filtrar o JSON de modelos automaticamente.${RESET}"
fi

echo -e "\n${VERDE}Mineração concluída! Todos os arquivos estão na pasta ./apis_mineradas/${RESET}"
