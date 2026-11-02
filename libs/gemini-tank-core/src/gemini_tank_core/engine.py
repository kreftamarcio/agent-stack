from __future__ import annotations

import json
import os
from collections.abc import AsyncGenerator
from typing import TypeVar

from dotenv import load_dotenv
load_dotenv(override=True)

import httpx
from google import genai
from google.genai import types
from google.genai.errors import APIError, ClientError
from loguru import logger
from pydantic import BaseModel, Field
from pydantic_settings import BaseSettings, SettingsConfigDict

from .tools import DuckDBAnalyticsTool, StealthScrapeTool


def sanitize_gemini_model(model_name: str | None) -> str:
    legacy_or_invalid = {
        "gemini-flash-latest",
        "gemini-2.5-flash",
        "gemini-2.0-flash",
        "gemini-1.5-flash",
        "gemini-pro-latest",
        "gemini-1.5-pro",
    }
    raw = (model_name or "").strip()
    if not raw or raw in legacy_or_invalid:
        return "models/gemini-3-flash-preview"
    if not raw.startswith("models/"):
        return f"models/{raw}"
    return raw


class TankConfig(BaseSettings):
    gemini_api_key: str = Field(
        default_factory=lambda: os.getenv("GEMINI_API_KEY") or os.getenv("GOOGLE_API_KEY") or ""
    )
    default_model: str = Field(
        default_factory=lambda: sanitize_gemini_model(os.getenv("DEFAULT_GEMINI_MODEL"))
    )
    enable_caching: bool = Field(
        default_factory=lambda: os.getenv("ENABLE_CONTEXT_CACHING", "true").lower() == "true"
    )

    model_config = SettingsConfigDict(extra="ignore")


T = TypeVar("T", bound=BaseModel)


class GeminiTankEngine:
    """Turbo 200% Accelerated Gemini Engine supporting failover and Pydantic structured output."""

    def __init__(self, api_key: str | None = None, model: str | None = None):
        self.config = TankConfig()
        self.model = model or self.config.default_model

        all_keys: list[str | None] = [api_key, self.config.gemini_api_key]
        raw_keys_env = os.getenv("GEMINI_API_KEYS", "")
        if raw_keys_env:
            for k_item in raw_keys_env.split(","):
                all_keys.append(k_item.strip())
        for i in range(1, 15):
            all_keys.append(os.getenv(f"GEMINI_API_KEY_{i}"))
        all_keys.extend([
            os.getenv("GEMINI_API_KEY_PRO"),
            os.getenv("GOOGLE_API_KEY")
        ])

        self.api_keys: list[str] = []
        for k in all_keys:
            if k and k.strip() and k.strip() not in self.api_keys:
                self.api_keys.append(k.strip())

        if not self.api_keys:
            logger.warning("[GeminiTankEngine] No GEMINI_API_KEY detected in environment.")

        self.current_key_idx = 0
        current_k = self.api_keys[0] if self.api_keys else ""
        self.api_key = current_k
        if current_k:
            os.environ["GOOGLE_API_KEY"] = current_k
            os.environ["GEMINI_API_KEY"] = current_k

        self.client = genai.Client(api_key=current_k)
        logger.info(f"[GeminiTankEngine] Initialized with pool of {len(self.api_keys)} keys | Model: {self.model}")

    def _rotate_client(self):
        """Rotates to next healthy Gemini key in the pool."""
        if len(self.api_keys) > 1:
            self.current_key_idx = (self.current_key_idx + 1) % len(self.api_keys)
            next_key = self.api_keys[self.current_key_idx]
            self.api_key = next_key
            os.environ["GOOGLE_API_KEY"] = next_key
            os.environ["GEMINI_API_KEY"] = next_key
            self.client = genai.Client(api_key=next_key)
            logger.info(f"🔄 [GeminiTankEngine Failover] Rotated to key #{self.current_key_idx + 1} ({next_key[:12]}...)")

    def _get_groq_keys(self) -> list[str]:
        keys = [os.getenv("GROQ_API_KEY"), os.getenv("GROQ_API_KEY_2"), os.getenv("GROQ_API_KEY_3")]
        return [k for k in keys if k]

    def _fallback_groq_sync(self, prompt: str, system_instruction: str | None = None) -> str:
        keys = self._get_groq_keys()
        if not keys:
            raise RuntimeError("No Groq API keys available for failover.")
        msgs = []
        if system_instruction:
            msgs.append({"role": "system", "content": system_instruction})
        msgs.append({"role": "user", "content": prompt})
        
        with httpx.Client(timeout=15.0) as client:
            for key in keys:
                try:
                    headers = {"Authorization": f"Bearer {key}", "Content-Type": "application/json"}
                    resp = client.post(
                        "https://api.groq.com/openai/v1/chat/completions",
                        headers=headers,
                        json={"model": "qwen/qwen3.8-27b", "messages": msgs, "temperature": 0.2},
                    )
                    if resp.status_code == 200:
                        return resp.json()["choices"][0]["message"]["content"]
                except Exception:
                    continue
        raise RuntimeError("All Groq keys failed during sync fallback.")

    async def _fallback_groq_async(self, prompt: str, system_instruction: str | None = None) -> str:
        keys = self._get_groq_keys()
        if not keys:
            raise RuntimeError("No Groq API keys available for failover.")
        msgs = []
        if system_instruction:
            msgs.append({"role": "system", "content": system_instruction})
        msgs.append({"role": "user", "content": prompt})
        
        async with httpx.AsyncClient(timeout=15.0) as client:
            for key in keys:
                try:
                    headers = {"Authorization": f"Bearer {key}", "Content-Type": "application/json"}
                    resp = await client.post(
                        "https://api.groq.com/openai/v1/chat/completions",
                        headers=headers,
                        json={"model": "qwen/qwen3.8-27b", "messages": msgs, "temperature": 0.2},
                    )
                    if resp.status_code == 200:
                        return resp.json()["choices"][0]["message"]["content"]
                except Exception:
                    continue
        raise RuntimeError("All Groq keys failed during async fallback.")

    async def _fallback_groq_structured_async(
        self, prompt: str, schema: type[T], system_instruction: str | None = None
    ) -> T:
        keys = self._get_groq_keys()
        if not keys:
            raise RuntimeError("No Groq API keys available for failover.")
        schema_json = json.dumps(schema.model_json_schema())
        sys_msg = (
            (system_instruction or "You are an expert AI.")
            + "\nOutput STRICTLY valid JSON conforming to this schema:\n"
            + schema_json
        )
        msgs = [
            {"role": "system", "content": sys_msg},
            {"role": "user", "content": prompt},
        ]
        async with httpx.AsyncClient(timeout=15.0) as client:
            for key in keys:
                try:
                    headers = {"Authorization": f"Bearer {key}", "Content-Type": "application/json"}
                    resp = await client.post(
                        "https://api.groq.com/openai/v1/chat/completions",
                        headers=headers,
                        json={
                            "model": "qwen/qwen3.8-27b",
                            "messages": msgs,
                            "response_format": {"type": "json_object"},
                            "temperature": 0.1,
                        },
                    )
                    if resp.status_code == 200:
                        content = resp.json()["choices"][0]["message"]["content"]
                        return schema.model_validate_json(content)
                except Exception:
                    continue
        raise RuntimeError("All Groq keys failed during structured async fallback.")

    def ask(self, prompt: str, system_instruction: str | None = None) -> str:
        cfg = types.GenerateContentConfig(
            system_instruction=system_instruction
            or "Você é um PhD em Engenharia de Software e IA. Responda em Português Brasileiro (PT-BR) com máxima densidade técnica.",
            temperature=0.2,
        )
        max_attempts = max(1, len(self.api_keys))
        last_exc = None
        for attempt in range(max_attempts):
            try:
                resp = self.client.models.generate_content(
                    model=self.model,
                    contents=prompt,
                    config=cfg,
                )
                return resp.text or ""
            except (ClientError, APIError, Exception) as exc:
                last_exc = exc
                logger.warning(f"[GeminiTankEngine] Key #{self.current_key_idx + 1} failed: {exc}. Trying next key...")
                self._rotate_client()

        logger.warning(f"[GeminiTankEngine] All Gemini keys exhausted ({last_exc}). Failing over to Groq LPU...")
        return self._fallback_groq_sync(prompt, system_instruction)

    async def ask_async(self, prompt: str, system_instruction: str | None = None) -> str:
        """Asynchronous non-blocking generation using Google GenAI 1.0 client.aio with failover."""
        cfg = types.GenerateContentConfig(
            system_instruction=system_instruction
            or "Você é um PhD em Engenharia de Software e IA. Responda em Português Brasileiro (PT-BR) com máxima densidade técnica.",
            temperature=0.2,
        )
        max_attempts = max(1, len(self.api_keys))
        last_exc = None
        for attempt in range(max_attempts):
            try:
                resp = await self.client.aio.models.generate_content(
                    model=self.model,
                    contents=prompt,
                    config=cfg,
                )
                return resp.text or ""
            except (ClientError, APIError, Exception) as exc:
                last_exc = exc
                logger.warning(f"[GeminiTankEngine] Key #{self.current_key_idx + 1} failed async: {exc}. Trying next key...")
                self._rotate_client()

        logger.warning(f"[GeminiTankEngine] All Gemini keys exhausted ({last_exc}). Failing over to Groq LPU...")
        return await self._fallback_groq_async(prompt, system_instruction)

    def ask_structured(
        self, prompt: str, schema: type[T], system_instruction: str | None = None
    ) -> T:
        cfg = types.GenerateContentConfig(
            system_instruction=system_instruction,
            response_mime_type="application/json",
            response_schema=schema,
            temperature=0.1,
        )
        max_attempts = max(1, len(self.api_keys))
        last_exc = None
        for attempt in range(max_attempts):
            try:
                resp = self.client.models.generate_content(
                    model=self.model,
                    contents=prompt,
                    config=cfg,
                )
                if not resp.text:
                    raise ValueError("Empty response received from Gemini model")
                return schema.model_validate_json(resp.text)
            except (ClientError, APIError, Exception) as exc:
                last_exc = exc
                logger.warning(f"[GeminiTankEngine] Key #{self.current_key_idx + 1} structured failed: {exc}. Trying next key...")
                self._rotate_client()

        logger.warning(f"[GeminiTankEngine] All Gemini keys exhausted for structured ({last_exc}). Failing over to Groq LPU...")
        keys = self._get_groq_keys()
        if not keys:
            raise RuntimeError("No Groq keys available for structured fallback") from last_exc
        schema_json = json.dumps(schema.model_json_schema())
        sys_msg = (
            (system_instruction or "You are an expert AI.")
            + "\nOutput STRICTLY valid JSON conforming to this schema:\n"
            + schema_json
        )
        with httpx.Client(timeout=15.0) as client:
            for key in keys:
                try:
                    headers = {"Authorization": f"Bearer {key}", "Content-Type": "application/json"}
                    res = client.post(
                        "https://api.groq.com/openai/v1/chat/completions",
                        headers=headers,
                        json={
                            "model": "qwen/qwen3.8-27b",
                            "messages": [
                                {"role": "system", "content": sys_msg},
                                {"role": "user", "content": prompt},
                            ],
                            "response_format": {"type": "json_object"},
                            "temperature": 0.1,
                        },
                    )
                    if res.status_code == 200:
                        return schema.model_validate_json(res.json()["choices"][0]["message"]["content"])
                except Exception:
                    continue
        raise RuntimeError("All Groq keys failed during structured sync fallback.") from last_exc

    async def ask_structured_async(
        self, prompt: str, schema: type[T], system_instruction: str | None = None
    ) -> T:
        """Asynchronous non-blocking structured output validation with automatic failover."""
        cfg = types.GenerateContentConfig(
            system_instruction=system_instruction,
            response_mime_type="application/json",
            response_schema=schema,
            temperature=0.1,
        )
        try:
            resp = await self.client.aio.models.generate_content(
                model=self.model,
                contents=prompt,
                config=cfg,
            )
            if not resp.text:
                raise ValueError("Empty response received from Gemini model")
            return schema.model_validate_json(resp.text)
        except (ClientError, APIError, Exception) as exc:
            logger.warning(
                f"[GeminiTankEngine] Gemini structured call failed ({exc}). Failing over to Groq LPU..."
            )
            return await self._fallback_groq_structured_async(prompt, schema, system_instruction)

    async def ask_stream(
        self, prompt: str, system_instruction: str | None = None
    ) -> AsyncGenerator[str, None]:
        """Streaming generator yielding tokens in real-time as they are produced."""
        cfg = types.GenerateContentConfig(
            system_instruction=system_instruction,
            temperature=0.2,
        )
        try:
            async for chunk in await self.client.aio.models.generate_content_stream(
                model=self.model, contents=prompt, config=cfg
            ):
                if chunk.text:
                    yield chunk.text
        except Exception as exc:
            logger.warning(f"[GeminiTankEngine] Stream failed ({exc}), falling back to Groq...")
            res = await self._fallback_groq_async(prompt, system_instruction)
            yield res

    def analyze_with_tools(self, prompt: str) -> str:
        """Execute with built-in scraping and DuckDB tools."""

        def tool_sql(query: str) -> str:
            """Execute analytical SQL query using DuckDB."""
            return DuckDBAnalyticsTool.query(query)

        def tool_scrape(url: str) -> str:
            """Scrape clean markdown from URL bypassing bot protections."""
            return StealthScrapeTool.scrape(url)

        cfg = types.GenerateContentConfig(tools=[tool_sql, tool_scrape], temperature=0.1)
        resp = self.client.models.generate_content(model=self.model, contents=prompt, config=cfg)
        return resp.text or ""
