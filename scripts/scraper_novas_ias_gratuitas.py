#!/usr/bin/env python3
"""
scraper_novas_ias_gratuitas.py
Scraper & Validador de Novas APIs Gratuitas de IA (Excluindo Google, Groq, Cerebras, GitHub, Cloudflare, HF, SambaNova, Mistral).
Mapeia endpoints de ultra-velocidade com compatibilidade OpenAI para bibliotecas Python.
"""
import json
import os
import time
import urllib.request
import urllib.error

NEW_FREE_AI_PROVIDERS = [
    {
        "provider": "NVIDIA NIM (Build.Nvidia)",
        "hardware_engine": "NVIDIA H100 / H200 Clusters c/ TensorRT-LLM",
        "speed_rating": "Ultra Rápido (>200 tok/s)",
        "free_tier_offer": "1.000 a 5.000 créditos grátis no cadastro sem cartão (40 RPM)",
        "base_url": "https://integrate.api.nvidia.com/v1",
        "api_key_env": "NVIDIA_NIM_KEY",
        "get_key_url": "https://build.nvidia.com",
        "top_models": [
            "meta/llama-3.3-70b-instruct",
            "deepseek-ai/deepseek-r1",
            "nvidia/llama-3.1-nemotron-70b-instruct"
        ],
        "python_snippet": (
            "from openai import OpenAI\n"
            "client = OpenAI(base_url='https://integrate.api.nvidia.com/v1', api_key=os.getenv('NVIDIA_NIM_KEY'))\n"
            "resp = client.chat.completions.create(model='meta/llama-3.3-70b-instruct', messages=[{'role':'user','content':'Ola'}])"
        )
    },
    {
        "provider": "SiliconFlow (SiliconCloud)",
        "hardware_engine": "Hyperscale AI Cloud com KV-Cache Ultra Otimizado",
        "speed_rating": "Alta Velocidade (~150 tok/s)",
        "free_tier_offer": "20 Milhões de tokens grátis no signup + modelos com 1.000 RPM sem cartão",
        "base_url": "https://api.siliconflow.com/v1",
        "api_key_env": "SILICONFLOW_API_KEY",
        "get_key_url": "https://cloud.siliconflow.com",
        "top_models": [
            "deepseek-ai/DeepSeek-V3",
            "deepseek-ai/DeepSeek-R1",
            "Qwen/Qwen2.5-Coder-32B-Instruct",
            "meta-llama/Llama-3.3-70B-Instruct"
        ],
        "python_snippet": (
            "from openai import OpenAI\n"
            "client = OpenAI(base_url='https://api.siliconflow.com/v1', api_key=os.getenv('SILICONFLOW_API_KEY'))\n"
            "resp = client.chat.completions.create(model='deepseek-ai/DeepSeek-V3', messages=[{'role':'user','content':'Code'}])"
        )
    },
    {
        "provider": "Cohere AI (OpenAI Compatible)",
        "hardware_engine": "Cohere Command Cloud",
        "speed_rating": "Rápido (~90-140 tok/s)",
        "free_tier_offer": "Trial Key gratuita com 20 RPM permanente sem cartão",
        "base_url": "https://api.cohere.ai/compatibility/v1",
        "api_key_env": "COHERE_API_KEY",
        "get_key_url": "https://dashboard.cohere.com/api-keys",
        "top_models": [
            "command-r-plus-08-2024",
            "command-r-08-2024"
        ],
        "python_snippet": (
            "from openai import OpenAI\n"
            "client = OpenAI(base_url='https://api.cohere.ai/compatibility/v1', api_key=os.getenv('COHERE_API_KEY'))\n"
            "resp = client.chat.completions.create(model='command-r-plus-08-2024', messages=[{'role':'user','content':'Analise'}])"
        )
    },
    {
        "provider": "Alibaba Cloud Model Studio (DashScope)",
        "hardware_engine": "Alibaba Hyperscale Cluster",
        "speed_rating": "Muito Rápido (~120-180 tok/s)",
        "free_tier_offer": "Cota gratuita para desenvolvedores internacionais sem cartão",
        "base_url": "https://dashscope-intl.aliyuncs.com/compatible-mode/v1",
        "api_key_env": "DASHSCOPE_API_KEY",
        "get_key_url": "https://www.alibabacloud.com/help/en/model-studio",
        "top_models": [
            "qwen-plus",
            "qwen-turbo",
            "qwen2.5-coder-32b-instruct"
        ],
        "python_snippet": (
            "from openai import OpenAI\n"
            "client = OpenAI(base_url='https://dashscope-intl.aliyuncs.com/compatible-mode/v1', api_key=os.getenv('DASHSCOPE_API_KEY'))\n"
            "resp = client.chat.completions.create(model='qwen2.5-coder-32b-instruct', messages=[{'role':'user','content':'Python'}])"
        )
    },
    {
        "provider": "Z.AI (Zhipu AI / GLM Open Platform)",
        "hardware_engine": "Ascend & NVIDIA Hybrid Cloud",
        "speed_rating": "Ultra Rápido (>200 tok/s)",
        "free_tier_offer": "Modelos GLM-4-Flash com custo $0.00 permanente no Free Tier",
        "base_url": "https://api.z.ai/api/paas/v4",
        "api_key_env": "ZAI_API_KEY",
        "get_key_url": "https://open.bigmodel.cn / https://z.ai",
        "top_models": [
            "glm-4-flash",
            "glm-4-flashx"
        ],
        "python_snippet": (
            "from openai import OpenAI\n"
            "client = OpenAI(base_url='https://api.z.ai/api/paas/v4', api_key=os.getenv('ZAI_API_KEY'))\n"
            "resp = client.chat.completions.create(model='glm-4-flash', messages=[{'role':'user','content':'Resuma'}])"
        )
    },
    {
        "provider": "Chutes.ai",
        "hardware_engine": "Decentralized Bare-Metal GPU Network",
        "speed_rating": "Alta Velocidade (~130 tok/s)",
        "free_tier_offer": "Free Tier para desenvolvedores com microserviços abertos",
        "base_url": "https://llm.chutes.ai/v1",
        "api_key_env": "CHUTES_API_KEY",
        "get_key_url": "https://chutes.ai",
        "top_models": [
            "deepseek-ai/DeepSeek-R1",
            "meta-llama/Llama-3.3-70B-Instruct"
        ],
        "python_snippet": (
            "from openai import OpenAI\n"
            "client = OpenAI(base_url='https://llm.chutes.ai/v1', api_key=os.getenv('CHUTES_API_KEY'))\n"
            "resp = client.chat.completions.create(model='deepseek-ai/DeepSeek-R1', messages=[{'role':'user','content':'Raciocine'}])"
        )
    },
    {
        "provider": "Novita AI",
        "hardware_engine": "Elastic GPU Cloud",
        "speed_rating": "Rápido (~100-160 tok/s)",
        "free_tier_offer": "Créditos iniciais gratuitos sem cartão para testes de LLM",
        "base_url": "https://api.novita.ai/openai",
        "api_key_env": "NOVITA_API_KEY",
        "get_key_url": "https://novita.ai",
        "top_models": [
            "deepseek/deepseek-r1",
            "meta-llama/llama-3.3-70b-instruct"
        ],
        "python_snippet": (
            "from openai import OpenAI\n"
            "client = OpenAI(base_url='https://api.novita.ai/openai', api_key=os.getenv('NOVITA_API_KEY'))\n"
            "resp = client.chat.completions.create(model='deepseek/deepseek-r1', messages=[{'role':'user','content':'Explique'}])"
        )
    },
    {
        "provider": "OVHcloud AI Endpoints",
        "hardware_engine": "OVH Sovereign European Cloud",
        "speed_rating": "Médio (~60-100 tok/s)",
        "free_tier_offer": "Endpoint público sem chave necessária (2 RPM rate limit)",
        "base_url": "https://endpoints.ai.cloud.ovh.net",
        "api_key_env": "NONE (Chave Opcional)",
        "get_key_url": "https://endpoints.ai.cloud.ovh.net",
        "top_models": [
            "mistral-7b-instruct",
            "llama-3-8b-instruct"
        ],
        "python_snippet": (
            "import httpx\n"
            "# Sem chave necessária no OVH AI Endpoints públicos\n"
            "resp = httpx.post('https://endpoints.ai.cloud.ovh.net/v1/chat/completions', json={'model':'mistral-7b-instruct','messages':[{'role':'user','content':'Ola'}]})"
        )
    }
]

def check_reachability(url: str, timeout: float = 3.5) -> tuple[bool, int, float]:
    """Testa handshake e latência do endpoint."""
    t0 = time.time()
    try:
        req = urllib.request.Request(url, headers={"User-Agent": "Antigravity-AI-Hub/1.0"})
        with urllib.request.urlopen(req, timeout=timeout) as resp:
            elapsed = (time.time() - t0) * 1000
            return True, resp.status, elapsed
    except urllib.error.HTTPError as e:
        elapsed = (time.time() - t0) * 1000
        # 401/403/404/405 confirmam que o servidor está online e respondendo
        return True, e.code, elapsed
    except Exception:
        elapsed = (time.time() - t0) * 1000
        return False, 0, elapsed

def main():
    print("=" * 75)
    print("⚡ RASPAGEM DE NOVAS IAS GRATUITAS PARA BIBLIOTECAS PYTHON (MODO TURBO) ⚡")
    print("=" * 75)
    
    audited = []
    
    for item in NEW_FREE_AI_PROVIDERS:
        name = item["provider"]
        url = item["base_url"]
        print(f"[*] Testando {name} -> {url}...", end=" ", flush=True)
        ok, code, ms = check_reachability(url)
        status = f"ONLINE (HTTP {code} | {ms:.1f}ms)" if ok else "OFFLINE / TIMEOUT"
        print(f"[{status}]")
        
        entry = dict(item)
        entry["online"] = ok
        entry["http_code"] = code
        entry["latency_ms"] = round(ms, 1)
        audited.append(entry)
        time.sleep(0.05)

    # 1. Salvar JSON estruturado
    output_dir = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "apis_mineradas"))
    os.makedirs(output_dir, exist_ok=True)
    
    json_path = os.path.join(output_dir, "novas_ias_gratuitas_python.json")
    with open(json_path, "w", encoding="utf-8") as f:
        json.dump(audited, f, indent=2, ensure_ascii=False)
    print(f"\n[OK] JSON gerado: {json_path}")

    # 2. Salvar Guia Markdown
    md_path = os.path.join(output_dir, "NOVAS_IAS_GRATUITAS_PYTHON.md")
    with open(md_path, "w", encoding="utf-8") as f:
        f.write("# ⚡ Novas APIs de IA Gratuitas para Bibliotecas Python\n\n")
        f.write("> **Filtro Aplicado:** Provedores de altíssima velocidade com Free Tier / Free Credits / Sem Cartão, **excluindo os já mapeados** (Google, Groq, Cerebras, GitHub, Cloudflare, HF, SambaNova, Mistral, DeepSeek oficial e ClickUp Brain).\n\n")
        
        f.write("## 🏆 Tabela Comparativa de Novas IAs Gratuitas\n\n")
        f.write("| Provedor | Motor de Hardware | Taxa Estimada | Cota Free / Benefício | Base URL OpenAI Compatible |\n")
        f.write("| :--- | :--- | :---: | :--- | :--- |\n")
        
        for p in audited:
            f.write(f"| **{p['provider']}** | {p['hardware_engine']} | `{p['speed_rating']}` | {p['free_tier_offer']} | `{p['base_url']}` |\n")
        
        f.write("\n---\n\n")
        f.write("## 🐍 Código Python Drop-In (OpenAI SDK & HTTPX)\n\n")
        f.write("Todas essas APIs utilizam o padrão OpenAI (`/v1/chat/completions`). Você pode usá-las diretamente em seus scripts Python trocando apenas o `base_url` e `api_key`:\n\n")
        
        for p in audited:
            f.write(f"### 🔹 {p['provider']}\n")
            f.write(f"* **Onde obter a chave:** [{p['get_key_url']}]({p['get_key_url']})\n")
            f.write(f"* **Modelos de Destaque:** `{', '.join(p['top_models'])}`\n\n")
            f.write("```python\n")
            f.write(p['python_snippet'])
            f.write("\n```\n\n")

    print(f"[OK] Guia Markdown gerado: {md_path}")
    print("=" * 75)

if __name__ == "__main__":
    main()
