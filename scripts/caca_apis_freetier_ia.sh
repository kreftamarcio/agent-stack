#!/usr/bin/env bash
# caca_apis_freetier_ia.sh — Caçador de APIs Free Tier de Inteligência Artificial para IDEs e Agentes

export LC_NUMERIC=C

VERDE='\033[0;32m'
CIANO='\033[0;36m'
AMARELO='\033[1;33m'
MAGENTA='\033[0;35m'
RESET='\033[0m'

mkdir -p ./apis_mineradas
OUT_OPENROUTER_FREE="./apis_mineradas/openrouter_free_models.json"
OUT_CATALOG_FREE="./apis_mineradas/freetier_ai_providers.json"
OUT_REPORT="./apis_mineradas/RELATORIO_FREETIER_IA.md"

echo -e "${CIANO}========================================================================${RESET}"
echo -e "${CIANO}⚡ CAÇADOR DE APIS FREE TIER DE IA (LATÊNCIA ZERO & CUSTO ZERO) ⚡${RESET}"
echo -e "${CIANO}========================================================================${RESET}"

# 1. Minerar todos os modelos 100% gratuitos do OpenRouter Registry (:free)
echo -e "\n${AMARELO}[1/3] Caçando modelos 100% Gratuitos (:free) no OpenRouter Registry em tempo real...${RESET}"

curl -s "https://openrouter.ai/api/v1/models" | \
    jq '[.data[] | select(.id | endswith(":free")) | {
        id: .id,
        nome: .name,
        contexto: .context_length,
        prompt_preco: .pricing.prompt,
        completion_preco: .pricing.completion,
        descricao: (.description // "N/A" | split("\n")[0])
    }] | sort_by(.contexto) | reverse' > "$OUT_OPENROUTER_FREE"

TOTAL_OR_FREE=$(jq 'length' "$OUT_OPENROUTER_FREE")
echo -e "${VERDE}-> $TOTAL_OR_FREE Modelos 100% FREE TIER identificados no OpenRouter!${RESET}"

# Mostra os 10 primeiros
echo -e "\n${MAGENTA}=== TOP MODELOS 100% FREE NO OPENROUTER ===${RESET}"
jq -r '.[:10][] | "⚡ \(.id) [Ctx: \(.contexto) tok]"' "$OUT_OPENROUTER_FREE"

# 2. Compilar os Grandes Provedores com Free Tier Permanente (Google, Groq, Cerebras, GitHub, Cloudflare, HF)
echo -e "\n${AMARELO}[2/3] Mapeando Provedores Globais com Free Tier Nativo e Sem Cartão...${RESET}"

cat << 'EOF' > "$OUT_CATALOG_FREE"
[
  {
    "provider": "Google AI Studio (Gemini)",
    "tier_type": "100% Gratuito Permanente (Sem Cartão)",
    "free_quota": "15 RPM | 1.000.000 TPM | 1.500 RPD",
    "top_models": ["gemini-2.0-flash", "gemini-1.5-flash", "gemini-1.5-pro"],
    "context_window": "1.000.000 a 2.000.000 tokens",
    "base_url": "https://generativelanguage.googleapis.com/v1beta/openai/",
    "key_url": "https://aistudio.google.com/app/apikey",
    "ide_usage": "Suporta API padrão OpenAI no Continue.dev / VS Code"
  },
  {
    "provider": "Groq Cloud (LPU)",
    "tier_type": "Free Tier Imediato (Sem Cartão)",
    "free_quota": "30 RPM | 14.400 RPD | 6.000 a 30.000 TPM",
    "top_models": ["llama-3.3-70b-versatile", "llama-3.1-8b-instant", "deepseek-r1-distill-llama-70b"],
    "context_window": "128.000 tokens",
    "base_url": "https://api.groq.com/openai/v1",
    "key_url": "https://console.groq.com/keys",
    "ide_usage": "Compatível 100% OpenAI para Continue.dev / Cursor"
  },
  {
    "provider": "Cerebras Cloud",
    "tier_type": "Developer Free Tier",
    "free_quota": "30 RPM | 1.000.000 tokens/dia grátis",
    "top_models": ["llama3.3-70b", "llama3.1-8b"],
    "context_window": "8.192 a 128.000 tokens",
    "base_url": "https://api.cerebras.ai/v1",
    "key_url": "https://cloud.cerebras.ai",
    "ide_usage": "O mais rápido do mundo (>2.000 tokens/s)"
  },
  {
    "provider": "GitHub Models (Azure AI)",
    "tier_type": "Free com sua conta GitHub (Sem Cartão)",
    "free_quota": "150 requisições/dia por modelo (15 RPM)",
    "top_models": ["gpt-4o", "gpt-4o-mini", "claude-3-5-sonnet", "o1-mini", "llama-3.3-70b"],
    "context_window": "128.000 tokens",
    "base_url": "https://models.inference.ai.azure.com",
    "key_url": "https://github.com/settings/tokens (Personal Access Token)",
    "ide_usage": "Roda GPT-4o e Claude 3.5 Sonnet de graça com o token do GitHub"
  },
  {
    "provider": "Cloudflare Workers AI",
    "tier_type": "Free Tier Diário (10.000 Neurons/dia)",
    "free_quota": "10.000 Neurons/dia (~100k tokens/dia)",
    "top_models": ["@cf/meta/llama-3.3-70b-instruct", "@cf/deepseek-ai/deepseek-r1-distill-qwen-32b", "@cf/qwen/qwen2.5-coder-32b-instruct"],
    "context_window": "32.000 a 128.000 tokens",
    "base_url": "https://api.cloudflare.com/client/v4/accounts/{account_id}/ai/v1",
    "key_url": "https://dash.cloudflare.com/ai",
    "ide_usage": "Edge global com latência ultrabaixa"
  },
  {
    "provider": "Hugging Face Serverless API",
    "tier_type": "Free Tier Ilimitado c/ Rate Limits Comunitários",
    "free_quota": "Até 1.000 req/hora por modelo",
    "top_models": ["Qwen/Qwen2.5-Coder-32B-Instruct", "deepseek-ai/DeepSeek-R1-Distill-Qwen-32B"],
    "context_window": "32.000 a 64.000 tokens",
    "base_url": "https://api-inference.huggingface.co/v1",
    "key_url": "https://huggingface.co/settings/tokens",
    "ide_usage": "Maior repositório open-source do mundo"
  },
  {
    "provider": "SambaNova Cloud",
    "tier_type": "Developer Free Tier",
    "free_quota": "20 RPM | Generosa cota diária de tokens",
    "top_models": ["Meta-Llama-3.3-70B-Instruct", "Qwen2.5-Coder-32B-Instruct"],
    "context_window": "64.000 tokens",
    "base_url": "https://api.sambanova.ai/v1",
    "key_url": "https://cloud.sambanova.ai",
    "ide_usage": "Inferência a 500-1000 tok/s"
  },
  {
    "provider": "Mistral AI (Codestral Free Tier)",
    "tier_type": "Developer Key Gratuita",
    "free_quota": "1 request/segundo para codificação",
    "top_models": ["codestral-latest"],
    "context_window": "256.000 tokens",
    "base_url": "https://codestral.mistral.ai/v1",
    "key_url": "https://console.mistral.ai",
    "ide_usage": "Modelo especializado Fill-In-The-Middle para IDEs"
  }
]
EOF

# 3. Gerar o Relatório Final Consolidado em Markdown
echo -e "\n${AMARELO}[3/3] Sintetizando Guia Tático: $OUT_REPORT...${RESET}"

cat << 'EOF' > "$OUT_REPORT"
# 🎁 GUIA DEFINITIVO: APIS FREE TIER DE INTELIGÊNCIA ARTIFICIAL PARA IDES E AGENTES

> **Missão:** Obter o máximo poder computacional (Tokens/s e Raciocínio) sem custos e sem necessidade de cartão de crédito.

---

## ⚡ 1. Os 8 Maiores Provedores com Free Tier Oficial e Permanente

| Provedor | Cota Gratuita (Free Tier) | Melhores Modelos | Contexto | Onde Pegar a Chave Grátis |
| :--- | :--- | :--- | :---: | :--- |
| **Google AI Studio** | 15 RPM / 1.500 req/dia | `gemini-2.0-flash`<br>`gemini-1.5-pro` | **1M a 2M** | [aistudio.google.com](https://aistudio.google.com/app/apikey) |
| **Groq Cloud** | 30 RPM / 14.400 req/dia | `llama-3.3-70b`<br>`deepseek-r1-distill` | 128k | [console.groq.com](https://console.groq.com/keys) |
| **Cerebras Cloud** | 30 RPM / 1.000.000 tok/dia | `llama3.3-70b` (>2.000 tok/s) | 128k | [cloud.cerebras.ai](https://cloud.cerebras.ai) |
| **GitHub Models** | 150 req/dia por modelo | `gpt-4o`<br>`claude-3-5-sonnet` | 128k | [github.com/settings/tokens](https://github.com/settings/tokens) |
| **Cloudflare Workers AI** | 10.000 Neurons/dia | `qwen2.5-coder-32b`<br>`deepseek-r1` | 32k-128k | [dash.cloudflare.com](https://dash.cloudflare.com/ai) |
| **Hugging Face Serverless**| Até 1.000 req/hora | `Qwen2.5-Coder-32B` | 64k | [huggingface.co/settings/tokens](https://huggingface.co/settings/tokens) |
| **SambaNova Cloud** | 20 RPM / Alta cota diária | `Llama-3.3-70B`<br>`Qwen2.5-Coder` | 64k | [cloud.sambanova.ai](https://cloud.sambanova.ai) |
| **Mistral Codestral** | 1 req/s para código | `codestral-latest` | 256k | [console.mistral.ai](https://console.mistral.ai) |

---

## 🚀 2. Modelos 100% Gratuitos via OpenRouter Gateway
Usando uma única chave gratuita do OpenRouter (`https://openrouter.ai/keys`), você pode chamar todos os modelos terminados em `:free` com custo $0.00:

* `deepseek/deepseek-r1:free` — Raciocínio profundo de nível o1
* `meta-llama/llama-3.3-70b-instruct:free` — Melhor modelo aberto para arquitetura
* `google/gemini-2.0-flash-exp:free` — Janela ultra-longa
* `qwen/qwen-2.5-coder-32b-instruct:free` — Especialista de programação
* `mistralai/mistral-7b-instruct:free` — Leve e rápido

---

## 🛠️ 3. Configuração Pronta para Continue.dev (`~/.continue/config.json`)

```json
{
  "models": [
    {
      "title": "Groq Llama 3.3 70B (Grátis & Ultra Rápido)",
      "provider": "openai",
      "model": "llama-3.3-70b-versatile",
      "apiBase": "https://api.groq.com/openai/v1",
      "apiKey": "SUA_GROQ_KEY"
    },
    {
      "title": "Gemini 2.0 Flash (Grátis 1M Contexto)",
      "provider": "openai",
      "model": "gemini-2.0-flash",
      "apiBase": "https://generativelanguage.googleapis.com/v1beta/openai/",
      "apiKey": "SUA_GEMINI_KEY"
    },
    {
      "title": "Cerebras 70B (Grátis >2000 tok/s)",
      "provider": "openai",
      "model": "llama3.3-70b",
      "apiBase": "https://api.cerebras.ai/v1",
      "apiKey": "SUA_CEREBRAS_KEY"
    },
    {
      "title": "OpenRouter Free Router (Custo Zero)",
      "provider": "openrouter",
      "model": "openrouter/auto:free",
      "apiKey": "SUA_OPENROUTER_KEY"
    }
  ]
}
```
EOF

echo -e "\n${VERDE}========================================================================${RESET}"
echo -e "${VERDE}⚡ CAÇADA CONCLUÍDA COM SUCESSO! ⚡${RESET}"
echo -e "${CIANO}Relatório gerado em: $OUT_REPORT${RESET}"
echo -e "${CIANO}JSON de Modelos Free: $OUT_OPENROUTER_FREE${RESET}"
echo -e "${CIANO}JSON de Provedores: $OUT_CATALOG_FREE${RESET}"
echo -e "${VERDE}========================================================================${RESET}"
