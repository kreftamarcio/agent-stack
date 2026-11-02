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
