#!/usr/bin/env python3
"""
hard_dev_scraper.py
Cliente Python para a API Firecrawl (scrape, map e search) com suporte a múltiplas chaves via variáveis de ambiente.
"""

from __future__ import annotations

import os
import re
import sys
import time
from typing import Any, Dict, List, Optional
import httpx
from dotenv import load_dotenv

load_dotenv()


def _load_keyring() -> List[Dict[str, str]]:
    keys = [
        ("key-01-primary", os.getenv("FIRECRAWL_API_KEY", ""), "Primária"),
        ("key-02-backup", os.getenv("API_1_FIRECRAWL_KEY", ""), "Backup"),
        ("key-03-reserve", os.getenv("API_2_FIRECRAWL_BACKUP_KEY", ""), "Reserva"),
    ]
    return [{"id": k_id, "key": k_val, "role": role} for k_id, k_val, role in keys if k_val]


SCRAPE_CONFIG = {
    "formats": ["markdown", "links"],
    "onlyMainContent": True,
    "removeBase64Images": True,
    "blockAds": True,
    "parsePDF": True,
    "storeInCache": True,
    "maxAge": 86400000,
    "waitFor": 0,
}


class HardDevScraper:
    """Cliente Firecrawl com rotação de chaves configuradas no ambiente."""

    def __init__(self, key_ring: Optional[List[Dict[str, str]]] = None):
        self.key_ring = key_ring if key_ring is not None else _load_keyring()
        self._current_idx = 0

    @property
    def current_key(self) -> str:
        if not self.key_ring:
            raise RuntimeError("Nenhuma chave FIRECRAWL_API_KEY definida no ambiente.")
        return self.key_ring[self._current_idx]["key"]

    def _rotate_key(self) -> None:
        if not self.key_ring:
            return
        self._current_idx = (self._current_idx + 1) % len(self.key_ring)

    def _get_headers(self, key: Optional[str] = None) -> Dict[str, str]:
        token = key or self.current_key
        return {
            "Authorization": f"Bearer {token}",
            "Content-Type": "application/json",
        }

    @staticmethod
    def prune_content(text: str) -> str:
        if not text:
            return ""
        text = re.sub(r"(\?|&)(utm_[a-z]+|ref|fbclid|gclid)=[a-zA-Z0-9_\-]+", "", text)
        text = re.sub(r"!\[.*?\]\([^\)]+\)", "", text)
        text = re.sub(r"[ \t]+", " ", text)
        text = re.sub(r"\n{3,}", "\n\n", text)
        text = re.sub(r"[-=]{4,}", "---", text)
        return text.strip()

    def scrape(self, url: str, wait_for_spa: int = 0) -> Dict[str, Any]:
        if not self.key_ring:
            return {"success": False, "url": url, "error": "FIRECRAWL_API_KEY ausente no ambiente."}

        payload = dict(SCRAPE_CONFIG)
        payload["url"] = url
        if wait_for_spa > 0:
            payload["waitFor"] = wait_for_spa

        t0 = time.perf_counter()
        last_error = None

        for _ in range(len(self.key_ring)):
            with httpx.Client(timeout=35.0) as client:
                try:
                    resp = client.post(
                        "https://api.firecrawl.dev/v1/scrape",
                        headers=self._get_headers(),
                        json=payload,
                    )
                    if resp.status_code in (401, 402, 429):
                        last_error = f"HTTP {resp.status_code}: {resp.text}"
                        self._rotate_key()
                        continue

                    resp.raise_for_status()
                    data = resp.json().get("data", {})
                    raw_md = data.get("markdown", "")
                    cleaned_md = self.prune_content(raw_md)

                    return {
                        "success": True,
                        "url": url,
                        "title": data.get("metadata", {}).get("title", ""),
                        "markdown": cleaned_md,
                        "links_found": len(data.get("links", [])),
                        "links": data.get("links", [])[:30],
                        "latency_ms": round((time.perf_counter() - t0) * 1000, 2),
                    }
                except Exception as e:
                    last_error = str(e)
                    self._rotate_key()

        return {
            "success": False,
            "url": url,
            "error": last_error,
            "latency_ms": round((time.perf_counter() - t0) * 1000, 2),
        }
