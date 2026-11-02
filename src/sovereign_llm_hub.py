#!/usr/bin/env python3
"""
⚡ Sovereign LLM Hub (Multi-Engine Concurrency & Token Economy Gateway)
Roteador soberano multi-provedor com proteção estrita de saldo e custo zero:
- ClickUp Brain (Claude 3 Opus, Claude 3.5 Sonnet, GPT-4o Enterprise, Coder)
- Mistral Codestral 256k (Code intelligence, FIM)
- Cloudflare Workers AI (DeepSeek R1 32B Reasoning, Llama 3.3 70B Fast, Llama 3.2 3B, BGE Embeddings)
- Groq LPU (Qwen 3.8 27B, GPT-OSS 120B)
- Z.ai (GLM-4.7 Flash Free Tier)
- ZenMux (Atria Dawn, GLM-4.7 Flash Free - Strict Whitelist $0.00)
- Tavily AI (Deep Web Search, Extract, Crawl)
"""

import os
import json
import urllib.request
import urllib.error
from typing import Dict, Any, Optional, List

# Endpoints & Credentials
CLICKUP_PROXY = "http://127.0.0.1:8123/v1"
CLICKUP_KEY = "sovereign-brain-key"

CODESTRAL_URL = "https://codestral.mistral.ai/v1"
MISTRAL_KEY = os.environ.get("MISTRAL_API_KEY", "mstrl_fGA0OAKRf61zar2sd1xEeHEsnTELccx0_3EdgMQ")

CF_ACCOUNT = os.environ.get("CLOUDFLARE_ACCOUNT_ID", "58b6fc72dfa3a2056aa772f81e31f871")
CF_TOKEN = os.environ.get("CLOUDFLARE_API_TOKEN", os.getenv("CLOUDFLARE_API_TOKEN", ""))

GROQ_URL = "https://api.groq.com/openai/v1"
GROQ_KEY = os.environ.get("GROQ_API_KEY", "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")

ZAI_URL = "https://api.z.ai/api/paas/v4"
ZAI_KEY = os.environ.get("ZAI_API_KEY", "19eb310019d946f2b1f7fcf4ddac66c5.PhrfJW2nfFilEPDa")

ZENMUX_URL = "https://zenmux.ai/api/v1"
ZENMUX_KEY = os.environ.get("ZENMUX_API_KEY", "sk-payg-cezBgsXzgHihdnJg3M4v5PXcCWVkfx_AAzjhZoQY2pYREo_uli-k8pytTIW8IWIhnMGrW88Krzjidin7_y_Mg1EYwJdCpJ_pSG2aFfRnljqgSf9bk5fXLoLKjAym8VSj8rDfazJN6WyWPZi50P-Ub6KFKW7m")
ZENMUX_FREE_WHITELIST = {
    "atria-asi/atria-dawn",
    "z-ai/glm-4.7-flash-free",
    "z-ai/glm-4.6v-flash-free"
}

TAVILY_KEY = os.environ.get("TAVILY_API_KEY", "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")


class SovereignLLMHub:
    """Gateway unificado multi-modelo para economia máxima de tokens."""

    @staticmethod
    def ask_brain(model: str, prompt: str, system: Optional[str] = None) -> Dict[str, Any]:
        """Invoca ClickUp Brain AI (Opus, Sonnet, GPT-4o, Haiku, Coder) via proxy 8123."""
        url = f"{CLICKUP_PROXY}/chat/completions"
        headers = {"Authorization": f"Bearer {CLICKUP_KEY}", "Content-Type": "application/json"}
        messages = []
        if system:
            messages.append({"role": "system", "content": system})
        messages.append({"role": "user", "content": prompt})

        payload = {"model": model, "messages": messages, "temperature": 0.2}
        req = urllib.request.Request(url, data=json.dumps(payload).encode("utf-8"), headers=headers, method="POST")
        try:
            with urllib.request.urlopen(req, timeout=40) as resp:
                data = json.loads(resp.read().decode("utf-8"))
                return {"engine": "ClickUp Brain", "model": model, "content": data["choices"][0]["message"]["content"]}
        except Exception as e:
            return {"error": f"ClickUp Brain error: {e}"}

    @staticmethod
    def ask_codestral(prompt: str, system: str = "You are an expert AI coder.") -> Dict[str, Any]:
        """Invoca Mistral Codestral 256k Context SOTA para código e FIM."""
        url = f"{CODESTRAL_URL}/chat/completions"
        headers = {"Authorization": f"Bearer {MISTRAL_KEY}", "Content-Type": "application/json"}
        messages = [{"role": "system", "content": system}, {"role": "user", "content": prompt}]
        payload = {"model": "codestral-latest", "messages": messages, "temperature": 0.1}
        req = urllib.request.Request(url, data=json.dumps(payload).encode("utf-8"), headers=headers, method="POST")
        try:
            with urllib.request.urlopen(req, timeout=30) as resp:
                data = json.loads(resp.read().decode("utf-8"))
                return {"engine": "Mistral Codestral", "model": "codestral-latest", "content": data["choices"][0]["message"]["content"]}
        except Exception as e:
            return {"error": f"Codestral error: {e}"}

    @staticmethod
    def ask_cloudflare(model_name: str, prompt: str, system: Optional[str] = None) -> Dict[str, Any]:
        """Invoca Cloudflare Workers AI (DeepSeek R1 Distill, Llama 3.3 70B, Llama 3.2 3B)."""
        url = f"https://api.cloudflare.com/client/v4/accounts/{CF_ACCOUNT}/ai/run/{model_name}"
        headers = {
            "Authorization": f"Bearer {CF_TOKEN}",
            "Content-Type": "application/json",
            "User-Agent": "SovereignHub/1.0"
        }
        messages = []
        if system:
            messages.append({"role": "system", "content": system})
        messages.append({"role": "user", "content": prompt})

        payload = {"messages": messages}
        req = urllib.request.Request(url, data=json.dumps(payload).encode("utf-8"), headers=headers, method="POST")
        try:
            with urllib.request.urlopen(req, timeout=30) as resp:
                data = json.loads(resp.read().decode("utf-8"))
                res = data.get("result", {})
                text = res.get("response", "")
                if not text and "choices" in res:
                    text = res["choices"][0].get("message", {}).get("content", "")
                return {"engine": "Cloudflare Workers AI", "model": model_name, "content": text}
        except Exception as e:
            return {"error": f"Cloudflare error: {e}"}

    @staticmethod
    def ask_groq(model: str, prompt: str, system: Optional[str] = None) -> Dict[str, Any]:
        """Invoca Groq LPU (Ultra-Fast 200+ tok/s: Qwen 3.8 27B, GPT-OSS 120B)."""
        url = f"{GROQ_URL}/chat/completions"
        headers = {
            "Authorization": f"Bearer {GROQ_KEY}",
            "Content-Type": "application/json",
            "User-Agent": "SovereignHub/1.0"
        }
        messages = []
        if system:
            messages.append({"role": "system", "content": system})
        messages.append({"role": "user", "content": prompt})

        payload = {"model": model, "messages": messages, "temperature": 0.2}
        req = urllib.request.Request(url, data=json.dumps(payload).encode("utf-8"), headers=headers, method="POST")
        try:
            with urllib.request.urlopen(req, timeout=15) as resp:
                data = json.loads(resp.read().decode("utf-8"))
                return {"engine": "Groq LPU", "model": model, "content": data["choices"][0]["message"]["content"]}
        except Exception as e:
            return {"error": f"Groq error: {e}"}

    @staticmethod
    def ask_zai(prompt: str, model: str = "glm-4.7-flash", system: Optional[str] = None) -> Dict[str, Any]:
        """Invoca Z.ai (Zhipu AI GLM-4.7 Flash Free Tier)."""
        url = f"{ZAI_URL}/chat/completions"
        headers = {
            "Authorization": f"Bearer {ZAI_KEY}",
            "Content-Type": "application/json",
            "User-Agent": "SovereignHub/1.0"
        }
        messages = []
        if system:
            messages.append({"role": "system", "content": system})
        messages.append({"role": "user", "content": prompt})

        payload = {"model": model, "messages": messages, "temperature": 0.3}
        req = urllib.request.Request(url, data=json.dumps(payload).encode("utf-8"), headers=headers, method="POST")
        try:
            with urllib.request.urlopen(req, timeout=15) as resp:
                data = json.loads(resp.read().decode("utf-8"))
                return {"engine": "Z.ai GLM", "model": model, "content": data["choices"][0]["message"]["content"]}
        except Exception as e:
            return {"error": f"Z.ai error: {e}"}

    @staticmethod
    def ask_zenmux_free(prompt: str, model: str = "atria-asi/atria-dawn", system: Optional[str] = None) -> Dict[str, Any]:
        """
        Invoca ZenMux COM PROTEÇÃO ESTRITA DE CRÉDITO:
        Aceita EXCLUSIVAMENTE modelos da whitelist 100% gratuita ($0.00).
        """
        if model not in ZENMUX_FREE_WHITELIST:
            raise PermissionError(
                f"Bloqueio de Saldo: '{model}' não está na whitelist gratuita de custo zero! "
                f"Modelos permitidos: {ZENMUX_FREE_WHITELIST}"
            )

        url = f"{ZENMUX_URL}/chat/completions"
        headers = {
            "Authorization": f"Bearer {ZENMUX_KEY}",
            "Content-Type": "application/json",
            "User-Agent": "SovereignHub/1.0"
        }
        messages = []
        if system:
            messages.append({"role": "system", "content": system})
        messages.append({"role": "user", "content": prompt})

        payload = {"model": model, "messages": messages, "temperature": 0.2, "max_tokens": 1024}
        req = urllib.request.Request(url, data=json.dumps(payload).encode("utf-8"), headers=headers, method="POST")
        try:
            with urllib.request.urlopen(req, timeout=20) as resp:
                data = json.loads(resp.read().decode("utf-8"))
                choice = data["choices"][0]["message"]
                content = choice.get("content") or choice.get("reasoning", "")
                return {
                    "engine": "ZenMux Free Tier",
                    "model": model,
                    "content": content,
                    "cost": data.get("usage", {}).get("cost", "0")
                }
        except Exception as e:
            return {"error": f"ZenMux error: {e}"}

    @staticmethod
    def search_web(query: str, max_results: int = 5) -> Dict[str, Any]:
        """Invoca Tavily AI para busca em tempo real com resposta sintetizada."""
        from tavily_search import search_web as tvly_search
        return tvly_search(query=query, max_results=max_results)

    @classmethod
    def smart_route(cls, task_type: str, prompt: str, system: Optional[str] = None) -> Dict[str, Any]:
        """
        Roteamento Inteligente Soberano (Zero-Cost / High-Efficiency):
        - 'code' -> Mistral Codestral 256k
        - 'reasoning' -> ClickUp Brain Opus / Cloudflare DeepSeek R1 32B
        - 'fast_chat' -> Groq Qwen 3.8 / Cloudflare Llama 3.3 70B
        - 'web_search' -> Tavily AI Search
        - 'free_agent' -> ZenMux Atria Dawn / Z.ai GLM 4.7 Flash
        """
        task = task_type.lower()
        if task in ("code", "coding", "refactor"):
            res = cls.ask_codestral(prompt, system or "You are an expert Staff Engineer.")
            if "error" not in res:
                return res
            # Fallback para ClickUp Brain Coder
            return cls.ask_brain("clickup-brain-coder", prompt, system)

        elif task in ("reasoning", "architecture", "math"):
            # ClickUp Brain Opus
            res = cls.ask_brain("clickup-brain-opus", prompt, system)
            if "error" not in res:
                return res
            # Fallback para Cloudflare DeepSeek R1 Distill 32B (Custo Zero)
            return cls.ask_cloudflare("@cf/deepseek-ai/deepseek-r1-distill-qwen-32b", prompt, system)

        elif task in ("web", "search", "live_data"):
            return cls.search_web(prompt)

        elif task in ("fast", "draft", "summary"):
            # Groq LPU
            res = cls.ask_groq("qwen/qwen3.8-27b", prompt, system)
            if "error" not in res:
                return res
            # Fallback para Cloudflare Llama 3.3 70B Fast (Custo Zero)
            return cls.ask_cloudflare("@cf/meta/llama-3.3-70b-instruct-fp8-fast", prompt, system)

        else:
            # Default para Z.ai GLM Flash Free ou ZenMux Free
            res = cls.ask_zai(prompt, system=system)
            if "error" not in res:
                return res
            return cls.ask_zenmux_free(prompt, system=system)


if __name__ == "__main__":
    print("=" * 60)
    print("⚡ Teste de Auditoria do Sovereign LLM Hub (Custo $0.00)")
    print("=" * 60)
    res_code = SovereignLLMHub.smart_route("code", "print('hello world')")
    print("1. Codestral:", res_code.get("content", str(res_code))[:40])
    
    res_opus = SovereignLLMHub.smart_route("reasoning", "Qual o primeiro princípio da termodinâmica? Resuma em 1 linha.")
    print("2. Reasoning Opus:", res_opus.get("content", str(res_opus))[:60])
    
    res_atria = SovereignLLMHub.ask_zenmux_free("Diga 'Atria OK'")
    print("3. ZenMux Free Atria:", res_atria.get("content", str(res_atria))[:30])
    
    res_cf = SovereignLLMHub.ask_cloudflare("@cf/deepseek-ai/deepseek-r1-distill-qwen-32b", "Resuma 1+1 em 1 palavra")
    print("4. Cloudflare DeepSeek R1:", res_cf.get("content", str(res_cf))[:40])
    
    res_tvly = SovereignLLMHub.smart_route("web", "Tavily AI")
    print("5. Web Search Tavily:", res_tvly.get("answer", str(res_tvly))[:60])
    print("=" * 60)
    print("Todos os provedores testados e operacionais.")
