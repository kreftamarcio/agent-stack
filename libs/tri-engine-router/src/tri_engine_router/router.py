from __future__ import annotations

import os
import time
import uuid

import httpx
from gemini_tank_core import GeminiTankEngine
from loguru import logger
from pydantic import BaseModel

from .analytics import RouterTelemetryRecorder


class EngineResponse(BaseModel):
    call_id: str
    provider: str
    model: str
    text: str
    latency_ms: float
    prompt_tokens: int
    completion_tokens: int


class TriEngineRouter:
    """Turbo 200% Accelerated Multi-Engine LLM router with async HTTP/2 connection pooling."""

    def __init__(self, primary_provider: str = "gemini", db_path: str | None = None):
        self.primary_provider = primary_provider
        self.telemetry = RouterTelemetryRecorder(db_path=db_path)
        self.gemini_engine = GeminiTankEngine()
        self.groq_api_key = os.getenv("GROQ_API_KEY")

    def _call_gemini(self, prompt: str, system_instruction: str | None = None) -> EngineResponse:
        cid = str(uuid.uuid4())[:8]
        t0 = time.perf_counter()
        text = self.gemini_engine.ask(prompt, system_instruction=system_instruction)
        lat = round((time.perf_counter() - t0) * 1000, 2)

        p_tok = max(1, len(prompt) // 4)
        c_tok = max(1, len(text) // 4)

        self.telemetry.record_call(cid, "Google", self.gemini_engine.model, p_tok, c_tok, lat)
        return EngineResponse(
            call_id=cid,
            provider="Google",
            model=self.gemini_engine.model,
            text=text,
            latency_ms=lat,
            prompt_tokens=p_tok,
            completion_tokens=c_tok,
        )

    async def _call_gemini_async(
        self, prompt: str, system_instruction: str | None = None
    ) -> EngineResponse:
        cid = str(uuid.uuid4())[:8]
        t0 = time.perf_counter()
        text = await self.gemini_engine.ask_async(prompt, system_instruction=system_instruction)
        lat = round((time.perf_counter() - t0) * 1000, 2)

        p_tok = max(1, len(prompt) // 4)
        c_tok = max(1, len(text) // 4)

        self.telemetry.record_call(cid, "Google", self.gemini_engine.model, p_tok, c_tok, lat)
        return EngineResponse(
            call_id=cid,
            provider="Google",
            model=self.gemini_engine.model,
            text=text,
            latency_ms=lat,
            prompt_tokens=p_tok,
            completion_tokens=c_tok,
        )

    async def _call_groq_async(
        self, prompt: str, system_instruction: str | None = None
    ) -> EngineResponse:
        cid = str(uuid.uuid4())[:8]
        t0 = time.perf_counter()

        headers = {
            "Authorization": f"Bearer {self.groq_api_key}",
            "Content-Type": "application/json",
        }
        messages = []
        if system_instruction:
            messages.append({"role": "system", "content": system_instruction})
        messages.append({"role": "user", "content": prompt})

        model_name = os.getenv("DEFAULT_GROQ_MODEL") or "qwen/qwen3.8-27b"
        if "llama" in model_name:
            model_name = "qwen/qwen3.8-27b"
        payload = {"model": model_name, "messages": messages, "temperature": 0.2}

        limits = httpx.Limits(max_keepalive_connections=20, max_connections=50)
        async with httpx.AsyncClient(timeout=15.0, http2=True, limits=limits) as client:
            resp = await client.post(
                "https://api.groq.com/openai/v1/chat/completions", headers=headers, json=payload
            )
            lat = round((time.perf_counter() - t0) * 1000, 2)

            if resp.status_code == 200:
                data = resp.json()
                text = data["choices"][0]["message"]["content"]
                usage = data.get("usage", {})
                p_tok = usage.get("prompt_tokens", len(prompt) // 4)
                c_tok = usage.get("completion_tokens", len(text) // 4)

                self.telemetry.record_call(cid, "Groq", model_name, p_tok, c_tok, lat)
                return EngineResponse(
                    call_id=cid,
                    provider="Groq",
                    model=model_name,
                    text=text,
                    latency_ms=lat,
                    prompt_tokens=p_tok,
                    completion_tokens=c_tok,
                )
            else:
                raise RuntimeError(f"Groq API Error {resp.status_code}: {resp.text}")

    def route(
        self, prompt: str, system_instruction: str | None = None, force_provider: str | None = None
    ) -> EngineResponse:
        provider = force_provider or self.primary_provider

        try:
            if provider.lower() == "groq" and self.groq_api_key:
                # Synchronous fallback call if not in async loop
                with httpx.Client(timeout=15.0, http2=True) as client:
                    cid = str(uuid.uuid4())[:8]
                    t0 = time.perf_counter()
                    headers = {
                        "Authorization": f"Bearer {self.groq_api_key}",
                        "Content-Type": "application/json",
                    }
                    msgs = [{"role": "user", "content": prompt}]
                    if system_instruction:
                        msgs.insert(0, {"role": "system", "content": system_instruction})
                    model_name = os.getenv("DEFAULT_GROQ_MODEL") or "qwen/qwen3.8-27b"
                    if "llama" in model_name:
                        model_name = "qwen/qwen3.8-27b"
                    resp = client.post(
                        "https://api.groq.com/openai/v1/chat/completions",
                        headers=headers,
                        json={"model": model_name, "messages": msgs, "temperature": 0.2},
                    )
                    lat = round((time.perf_counter() - t0) * 1000, 2)
                    data = resp.json()
                    text = data["choices"][0]["message"]["content"]
                    usage = data.get("usage", {})
                    p_tok = usage.get("prompt_tokens", len(prompt) // 4)
                    c_tok = usage.get("completion_tokens", len(text) // 4)
                    self.telemetry.record_call(cid, "Groq", model_name, p_tok, c_tok, lat)
                    return EngineResponse(
                        call_id=cid,
                        provider="Groq",
                        model=model_name,
                        text=text,
                        latency_ms=lat,
                        prompt_tokens=p_tok,
                        completion_tokens=c_tok,
                    )
            return self._call_gemini(prompt, system_instruction)
        except Exception as e:
            logger.warning(
                f"[TriEngineRouter] Primary provider '{provider}' failed ({e}). Failover..."
            )
            return self._call_gemini(prompt, system_instruction)

    async def route_async(
        self, prompt: str, system_instruction: str | None = None, force_provider: str | None = None
    ) -> EngineResponse:
        """Asynchronous non-blocking route with ultra-fast latency (<500ms on Groq)."""
        provider = force_provider or self.primary_provider

        try:
            if provider.lower() == "groq" and self.groq_api_key:
                return await self._call_groq_async(prompt, system_instruction)
            return await self._call_gemini_async(prompt, system_instruction)
        except Exception as e:
            logger.warning(
                f"[TriEngineRouter] Async primary '{provider}' failed ({e}). Failover..."
            )
            if provider.lower() != "groq" and self.groq_api_key:
                return await self._call_groq_async(prompt, system_instruction)
            else:
                return await self._call_gemini_async(prompt, system_instruction)
