#!/usr/bin/env python3
"""
free_llm_python_hub.py
Cliente Unificado em Python para Novas APIs Gratuitas de IA de Ultra-Velocidade.
Compatível com OpenAI Python SDK e HTTPX nativo.
"""
from __future__ import annotations

import os
from typing import Generator
import httpx
from openai import OpenAI

class FreeLLMHub:
    """Hub unificado de instâncias de clientes para as novas APIs gratuitas de IA."""
    
    REGISTRY = {
        "nvidia": {
            "name": "NVIDIA NIM",
            "base_url": "https://integrate.api.nvidia.com/v1",
            "env_var": "NVIDIA_NIM_KEY",
            "default_model": "meta/llama-3.3-70b-instruct"
        },
        "siliconflow": {
            "name": "SiliconFlow",
            "base_url": "https://api.siliconflow.com/v1",
            "env_var": "SILICONFLOW_API_KEY",
            "default_model": "deepseek-ai/DeepSeek-V3"
        },
        "cohere": {
            "name": "Cohere Compatibility",
            "base_url": "https://api.cohere.ai/compatibility/v1",
            "env_var": "COHERE_API_KEY",
            "default_model": "command-r-plus-08-2024"
        },
        "dashscope": {
            "name": "Alibaba DashScope",
            "base_url": "https://dashscope-intl.aliyuncs.com/compatible-mode/v1",
            "env_var": "DASHSCOPE_API_KEY",
            "default_model": "qwen2.5-coder-32b-instruct"
        },
        "zai": {
            "name": "Z.AI GLM-4-Flash",
            "base_url": "https://api.z.ai/api/paas/v4",
            "env_var": "ZAI_API_KEY",
            "default_model": "glm-4-flash"
        },
        "chutes": {
            "name": "Chutes.ai",
            "base_url": "https://llm.chutes.ai/v1",
            "env_var": "CHUTES_API_KEY",
            "default_model": "deepseek-ai/DeepSeek-R1"
        },
        "novita": {
            "name": "Novita AI",
            "base_url": "https://api.novita.ai/openai",
            "env_var": "NOVITA_API_KEY",
            "default_model": "deepseek/deepseek-r1"
        }
    }

    @classmethod
    def get_client(cls, provider: str, api_key: str | None = None) -> OpenAI:
        """Retorna uma instância oficial do OpenAI SDK apontada para o provedor escolhido."""
        provider_key = provider.lower()
        if provider_key not in cls.REGISTRY:
            available = ", ".join(cls.REGISTRY.keys())
            raise ValueError(f"Provedor '{provider}' não suportado. Disponíveis: {available}")
        
        info = cls.REGISTRY[provider_key]
        key = api_key or os.getenv(info["env_var"]) or "dummy_key"
        
        return OpenAI(
            base_url=info["base_url"],
            api_key=key,
            timeout=30.0
        )

    @classmethod
    def quick_chat(cls, provider: str, prompt: str, model: str | None = None, api_key: str | None = None) -> str:
        """Executa um prompt direto e retorna o texto completo da resposta."""
        provider_key = provider.lower()
        info = cls.REGISTRY[provider_key]
        target_model = model or info["default_model"]
        
        client = cls.get_client(provider_key, api_key=api_key)
        response = client.chat.completions.create(
            model=target_model,
            messages=[{"role": "user", "content": prompt}],
            temperature=0.2
        )
        return response.choices[0].message.content or ""

    @classmethod
    def quick_stream(cls, provider: str, prompt: str, model: str | None = None, api_key: str | None = None) -> Generator[str, None, None]:
        """Executa streaming em tempo real token por token."""
        provider_key = provider.lower()
        info = cls.REGISTRY[provider_key]
        target_model = model or info["default_model"]
        
        client = cls.get_client(provider_key, api_key=api_key)
        stream = client.chat.completions.create(
            model=target_model,
            messages=[{"role": "user", "content": prompt}],
            temperature=0.2,
            stream=True
        )
        for chunk in stream:
            delta = chunk.choices[0].delta.content
            if delta:
                yield delta

if __name__ == "__main__":
    print("⚡ FreeLLMHub: Registrador de APIs Gratuitas Carregado com Sucesso! ⚡")
    print("Provedores Disponíveis no Hub Python:")
    for k, v in FreeLLMHub.REGISTRY.items():
        print(f"  • {k:12} -> {v['name']} ({v['base_url']}) | Default: {v['default_model']}")
