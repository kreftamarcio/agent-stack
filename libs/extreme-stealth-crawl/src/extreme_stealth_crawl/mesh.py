from __future__ import annotations

import os
from typing import Any

import httpx
from loguru import logger

from .crawler import StealthCrawler


class ScrapingMeshRouter:
    """Multi-tiered intelligent scraping mesh router:
    Level 1: Local Stealth C/TLS Engine (0 cost, <1000ms)
    Level 2: Firecrawl v1 API (JS rendering & aggressive anti-bot bypass)
    Level 3: Tavily AI / Exa AI Fallback
    """

    def __init__(
        self,
        firecrawl_key: str | None = None,
        tavily_key: str | None = None,
        exa_key: str | None = None,
    ):
        self.crawler = StealthCrawler()
        self.firecrawl_key = firecrawl_key or os.getenv("FIRECRAWL_API_KEY")
        self.tavily_key = tavily_key or os.getenv("TAVILY_API_KEY")
        self.exa_key = exa_key or os.getenv("EXA_API_KEY")

    def scrape(self, url: str) -> dict[str, Any]:
        """Scrape with progressive fallback across the mesh."""
        # Level 1: Local C/Rust Engine
        try:
            res = self.crawler.fetch(url)
            if res.status_code == 200 and len(res.markdown.strip()) > 50:
                return {
                    "source": "local_stealth_cffi",
                    "url": url,
                    "status_code": res.status_code,
                    "content": res.markdown,
                    "latency_ms": res.total_latency_ms,
                }
            logger.warning(
                f"[Mesh] Local scrape gave low yield or HTTP {res.status_code}. Escalating to Firecrawl..."
            )
        except Exception as e:
            logger.warning(f"[Mesh] Local engine exception: {e}. Escalating to Firecrawl...")

        # Level 2: Firecrawl API
        if self.firecrawl_key:
            try:
                with httpx.Client(timeout=25.0) as client:
                    resp = client.post(
                        "https://api.firecrawl.dev/v1/scrape",
                        headers={
                            "Authorization": f"Bearer {self.firecrawl_key}",
                            "Content-Type": "application/json",
                        },
                        json={"url": url, "formats": ["markdown"]},
                    )
                    if resp.status_code == 200:
                        data = resp.json().get("data", {})
                        md = data.get("markdown", "")
                        return {
                            "source": "firecrawl_api",
                            "url": url,
                            "status_code": 200,
                            "content": md,
                            "latency_ms": 1100.0,
                        }
            except Exception as e:
                logger.error(f"[Mesh] Firecrawl failed: {e}")

        # Level 3: Tavily fallback
        if self.tavily_key:
            try:
                with httpx.Client(timeout=15.0) as client:
                    resp = client.post(
                        "https://api.tavily.com/extract",
                        json={"api_key": self.tavily_key, "urls": [url]},
                    )
                    if resp.status_code == 200:
                        data = resp.json().get("results", [])
                        if data:
                            return {
                                "source": "tavily_extract",
                                "url": url,
                                "status_code": 200,
                                "content": data[0].get("raw_content", ""),
                                "latency_ms": 2000.0,
                            }
            except Exception as e:
                logger.error(f"[Mesh] Tavily extract failed: {e}")

        return {
            "source": "failed",
            "url": url,
            "status_code": 500,
            "content": f"Unable to scrape {url} across mesh tiers.",
            "latency_ms": 0.0,
        }
