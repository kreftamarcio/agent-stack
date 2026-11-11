#!/usr/bin/env python3
"""
⚡ Cloudflare Workers AI Python Client
Free Tier: 10,000 Neurons/dia (~100k-500k tokens dependendo do modelo).
Modelos Ativos Verificados: Llama 3.3 70B, DeepSeek R1 32B, Llama 3.2 3B, BGE Embeddings.
"""

import os
import json
import urllib.request
import urllib.error

# Segurança: id da conta e token vêm apenas do ambiente (.env, nunca commitado)
DEFAULT_ACCOUNT_ID = os.environ.get("CLOUDFLARE_ACCOUNT_ID", "")
DEFAULT_API_TOKEN = os.environ.get("CLOUDFLARE_API_TOKEN", "")

# Modelos 100% Free Tier Ativos
MODELS = {
    "llama3.3": "@cf/meta/llama-3.3-70b-instruct-fp8-fast",
    "deepseek-r1": "@cf/deepseek-ai/deepseek-r1-distill-qwen-32b",
    "llama3.2": "@cf/meta/llama-3.2-3b-instruct",
    "llama3.1": "@cf/meta/llama-3.1-8b-instruct",
    "embeddings": "@cf/baai/bge-large-en-v1.5"
}

class CloudflareAI:
    def __init__(self, account_id: str = None, api_token: str = None):
        self.account_id = account_id or DEFAULT_ACCOUNT_ID
        self.api_token = api_token or DEFAULT_API_TOKEN
        self.base_url = f"https://api.cloudflare.com/client/v4/accounts/{self.account_id}/ai/run"

    def chat(self, prompt: str, model_alias: str = "deepseek-r1", system_prompt: str = None) -> dict:
        model_name = MODELS.get(model_alias, model_alias)
        messages = []
        if system_prompt:
            messages.append({"role": "system", "content": system_prompt})
        messages.append({"role": "user", "content": prompt})

        headers = {
            "Authorization": f"Bearer {self.api_token}",
            "Content-Type": "application/json"
        }

        req = urllib.request.Request(
            f"{self.base_url}/{model_name}",
            data=json.dumps({"messages": messages}).encode("utf-8"),
            headers=headers,
            method="POST"
        )

        try:
            with urllib.request.urlopen(req, timeout=30) as resp:
                data = json.loads(resp.read().decode("utf-8"))
                result = data.get("result", {})
                # DeepSeek R1 returns "response", Llama returns "response" or choices
                resp_text = result.get("response", "")
                if not resp_text and "choices" in result:
                    resp_text = result["choices"][0].get("message", {}).get("content", "")
                return {
                    "success": True,
                    "model": model_name,
                    "response": resp_text
                }
        except urllib.error.HTTPError as e:
            return {"success": False, "status": e.code, "error": e.read().decode("utf-8", errors="ignore")}
        except Exception as e:
            return {"success": False, "error": str(e)}

    def embed(self, texts: list) -> dict:
        headers = {"Authorization": f"Bearer {self.api_token}", "Content-Type": "application/json"}
        req = urllib.request.Request(
            f"{self.base_url}/@cf/baai/bge-large-en-v1.5",
            data=json.dumps({"text": texts}).encode("utf-8"),
            headers=headers,
            method="POST"
        )
        try:
            with urllib.request.urlopen(req, timeout=15) as resp:
                data = json.loads(resp.read().decode("utf-8"))
                return {"success": True, "data": data.get("result", {}).get("data", [])}
        except Exception as e:
            return {"success": False, "error": str(e)}

if __name__ == "__main__":
    cf = CloudflareAI()
    print("Testing DeepSeek R1 on Cloudflare:")
    res = cf.chat("O que é um agente autônomo em poucas palavras?", model_alias="deepseek-r1")
    print(res.get("response", res)[:300])
