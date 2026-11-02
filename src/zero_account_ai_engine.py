#!/usr/bin/env python3
"""
zero_account_ai_engine.py
Motor de Inteligência Artificial ZERO-CONTA, ZERO-LOGIN e ZERO-API-KEY.
Permite executar modelos de ponta (GPT-4o, Claude 3.5, DeepSeek R1, Llama 3.3)
em scripts Python e IDEs sem criar nenhuma conta em nenhum serviço.
"""
from __future__ import annotations

import sys
from typing import Generator
import g4f
from g4f.client import Client

class ZeroAccountAI:
    """Interface direta para consumo de LLMs sem cadastro, contas ou chaves de API."""
    
    SUPPORTED_MODELS = [
        "gpt-4o",
        "gpt-4o-mini",
        "claude-3.5-sonnet",
        "deepseek-r1",
        "deepseek-v3",
        "llama-3.3-70b",
        "qwen-2.5-coder-32b"
    ]

    @classmethod
    def ask(cls, prompt: str, model: str = "gpt-4o-mini", web_search: bool = False) -> str:
        """Envia um prompt para o modelo escolhido sem precisar de credenciais."""
        client = Client()
        response = client.chat.completions.create(
            model=model,
            messages=[{"role": "user", "content": prompt}],
            web_search=web_search
        )
        return response.choices[0].message.content or ""

    @classmethod
    def stream(cls, prompt: str, model: str = "gpt-4o-mini") -> Generator[str, None, None]:
        """Faz streaming token por token sem precisar de login."""
        client = Client()
        response = client.chat.completions.create(
            model=model,
            messages=[{"role": "user", "content": prompt}],
            stream=True
        )
        for chunk in response:
            delta = chunk.choices[0].delta.content
            if delta:
                yield delta

    @classmethod
    def run_local_openai_gateway(cls, port: int = 1337):
        """Inicia um servidor local compatível 100% com a API OpenAI em http://127.0.0.1:port/v1."""
        from g4f.api import run_api
        print(f"⚡ Iniciando Gateway OpenAI Local em http://127.0.0.1:{port}/v1 (Sem conta / Sem chave) ⚡")
        run_api(host="127.0.0.1", port=port)

if __name__ == "__main__":
    test_prompt = "Diga apenas: 'ZERO_CONTA_OPERACIONAL_COM_SUCESSO'"
    print(f"[*] Testando ZeroAccountAI com modelo gpt-4o-mini...")
    res = ZeroAccountAI.ask(test_prompt)
    print(f"[RESPOSTA]: {res.strip()}")
