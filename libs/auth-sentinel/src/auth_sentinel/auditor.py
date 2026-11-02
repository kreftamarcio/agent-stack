from __future__ import annotations

import asyncio
import os
import time
from typing import Any

import httpx
from dotenv import load_dotenv
from pydantic import BaseModel

load_dotenv()


class ServiceHealthResult(BaseModel):
    service_name: str
    category: str
    key_name: str
    masked_key: str
    status: str
    status_code: int
    latency_ms: float
    details: str


def mask_key(secret: str | None) -> str:
    if not secret:
        return "NÃO CONFIGURADO"
    if len(secret) <= 10:
        return f"{secret[:2]}***{secret[-2:]}"
    return f"{secret[:4]}...{secret[-4:]}"


class SentinelAuditor:
    """Concurrent, resilient multi-provider healthcheck auditor."""

    def __init__(self, env_path: str | None = None):
        if env_path:
            load_dotenv(env_path)

    async def audit_service(
        self,
        name: str,
        category: str,
        key_env: str,
        test_url: str,
        headers_func,
        payload: dict[str, Any] | None = None,
        method: str = "GET",
    ) -> ServiceHealthResult:
        key = os.getenv(key_env)
        masked = mask_key(key)

        if not key:
            return ServiceHealthResult(
                service_name=name,
                category=category,
                key_name=key_env,
                masked_key=masked,
                status="EMPTY",
                status_code=0,
                latency_ms=0.0,
                details="Chave ausente no ambiente",
            )

        t0 = time.perf_counter()
        async with httpx.AsyncClient(timeout=10.0) as client:
            try:
                headers = headers_func(key)
                if method == "POST":
                    resp = await client.post(test_url, headers=headers, json=payload or {})
                else:
                    resp = await client.get(test_url, headers=headers)

                lat = round((time.perf_counter() - t0) * 1000, 2)
                is_ok = resp.status_code in (200, 201)
                return ServiceHealthResult(
                    service_name=name,
                    category=category,
                    key_name=key_env,
                    masked_key=masked,
                    status="AUTHENTICATED" if is_ok else f"HTTP_{resp.status_code}",
                    status_code=resp.status_code,
                    latency_ms=lat,
                    details="Validação com sucesso" if is_ok else resp.text[:120],
                )
            except Exception as e:
                lat = round((time.perf_counter() - t0) * 1000, 2)
                return ServiceHealthResult(
                    service_name=name,
                    category=category,
                    key_name=key_env,
                    masked_key=masked,
                    status="ERROR",
                    status_code=500,
                    latency_ms=lat,
                    details=str(e),
                )

    async def run_full_audit(self) -> list[ServiceHealthResult]:
        tasks = [
            self.audit_service(
                "GitHub API",
                "DevOps",
                "GH_TOKEN",
                "https://api.github.com/user",
                lambda k: {
                    "Authorization": f"Bearer {k}",
                    "Accept": "application/vnd.github.v3+json",
                },
            ),
            self.audit_service(
                "Google Gemini",
                "LLM",
                "GEMINI_API_KEY",
                f"https://generativelanguage.googleapis.com/v1beta/models?key={os.getenv('GEMINI_API_KEY')}",
                lambda _: {},
            ),
            self.audit_service(
                "Groq LPU",
                "LLM",
                "GROQ_API_KEY",
                "https://api.groq.com/openai/v1/models",
                lambda k: {"Authorization": f"Bearer {k}"},
            ),
            self.audit_service(
                "Firecrawl",
                "Scraping",
                "FIRECRAWL_API_KEY",
                "https://api.firecrawl.dev/v1/scrape",
                lambda k: {"Authorization": f"Bearer {k}", "Content-Type": "application/json"},
                payload={"url": "https://example.com", "formats": ["markdown"]},
                method="POST",
            ),
            self.audit_service(
                "Tavily AI",
                "Search",
                "TAVILY_API_KEY",
                "https://api.tavily.com/search",
                lambda _: {},
                payload={"api_key": os.getenv("TAVILY_API_KEY"), "query": "test", "max_results": 1},
                method="POST",
            ),
            self.audit_service(
                "Exa AI",
                "Search",
                "EXA_API_KEY",
                "https://api.exa.ai/search",
                lambda k: {"x-api-key": k, "Content-Type": "application/json"},
                payload={"query": "test", "numResults": 1},
                method="POST",
            ),
            self.audit_service(
                "Serper Google",
                "Search",
                "SERPER_API_KEY",
                "https://google.serper.dev/search",
                lambda k: {"X-API-KEY": k, "Content-Type": "application/json"},
                payload={"q": "test", "num": 1},
                method="POST",
            ),
            self.audit_service(
                "Hugging Face",
                "Model Hub",
                "HF_TOKEN",
                "https://huggingface.co/api/whoami-v2",
                lambda k: {"Authorization": f"Bearer {k}"},
            ),
        ]
        results = await asyncio.gather(*tasks)
        return list(results)
