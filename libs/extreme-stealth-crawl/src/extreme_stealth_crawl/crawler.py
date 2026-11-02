from __future__ import annotations

import asyncio
import time

import trafilatura
from curl_cffi import requests
from curl_cffi.requests import AsyncSession
from loguru import logger
from pydantic import BaseModel

from .parser import FastHTMLDoc


class ScrapedPage(BaseModel):
    url: str
    status_code: int
    raw_html: str
    markdown: str
    fetch_latency_ms: float
    parse_latency_ms: float
    total_latency_ms: float
    impersonate: str


class StealthCrawler:
    """Ultra-fast stealth HTTP crawler bypassing Cloudflare/Akamai via C TLS impersonation."""

    def __init__(self, default_impersonate: str = "chrome120", timeout: int | float = 15):
        self.default_impersonate = default_impersonate
        self.timeout = timeout

    def fetch(self, url: str, impersonate: str | None = None) -> ScrapedPage:
        imp = impersonate or self.default_impersonate
        t0 = time.perf_counter()

        logger.debug(f"[StealthCrawler] Fetching {url} with impersonate={imp}")
        response = requests.get(url, impersonate=imp, timeout=self.timeout)
        t_fetch = time.perf_counter()
        fetch_lat = (t_fetch - t0) * 1000

        # Trafilatura precision extraction
        markdown = (
            trafilatura.extract(
                response.text,
                include_links=True,
                include_formatting=True,
                output_format="markdown",
                favor_precision=True,
            )
            or response.text[:2000]
        )

        t_parse = time.perf_counter()
        parse_lat = (t_parse - t_fetch) * 1000
        total_lat = (t_parse - t0) * 1000

        return ScrapedPage(
            url=url,
            status_code=response.status_code,
            raw_html=response.text,
            markdown=markdown,
            fetch_latency_ms=round(fetch_lat, 2),
            parse_latency_ms=round(parse_lat, 2),
            total_latency_ms=round(total_lat, 2),
            impersonate=imp,
        )

    def parse(self, html: str) -> FastHTMLDoc:
        return FastHTMLDoc(html)


class AsyncStealthCrawler:
    """Turbo 200% Accelerated Async Stealth Crawler utilizing connection pooling and C multi-handle."""

    def __init__(
        self, default_impersonate: str = "chrome120", timeout: int | float = 15, max_concurrency: int = 10
    ):
        self.default_impersonate = default_impersonate
        self.timeout = timeout
        self.semaphore = asyncio.Semaphore(max_concurrency)

    async def fetch(self, session: AsyncSession, url: str) -> ScrapedPage:
        async with self.semaphore:
            t0 = time.perf_counter()
            response = await session.get(
                url, impersonate=self.default_impersonate, timeout=self.timeout
            )
            t_fetch = time.perf_counter()
            fetch_lat = (t_fetch - t0) * 1000

            markdown = (
                trafilatura.extract(
                    response.text,
                    include_links=True,
                    include_formatting=True,
                    output_format="markdown",
                    favor_precision=True,
                )
                or response.text[:2000]
            )

            t_parse = time.perf_counter()
            parse_lat = (t_parse - t_fetch) * 1000
            total_lat = (t_parse - t0) * 1000

            return ScrapedPage(
                url=url,
                status_code=response.status_code,
                raw_html=response.text,
                markdown=markdown,
                fetch_latency_ms=round(fetch_lat, 2),
                parse_latency_ms=round(parse_lat, 2),
                total_latency_ms=round(total_lat, 2),
                impersonate=self.default_impersonate,
            )

    async def fetch_many_concurrent(self, urls: list[str]) -> list[ScrapedPage]:
        """Fetches multiple URLs concurrently over a single pooled AsyncSession."""
        async with AsyncSession(impersonate=self.default_impersonate) as session:
            tasks = [self.fetch(session, u) for u in urls]
            return await asyncio.gather(*tasks, return_exceptions=False)
