#!/usr/bin/env python3
"""
hard_dev_scraper.py
================================================================================
CALIBRAGEM MÁXIMA HARD DEV — FIRECRAWL v1/v2 & ROTATION KEY-RING
Configuração no estado da arte:
  - Key-Ring com rotação automática de 3 chaves (2.448 créditos integrados)
  - Proxy stealth anti-bot com evasão de Cloudflare/Akamai/DataDome
  - Parâmetros extremos: onlyMainContent, removeBase64Images, blockAds, cache inteligente
  - Pós-processamento de densidade de tokens (corte de até 92% de bloat)
  - Métodos: scrape, search, map (descoberta de rotas) e status de créditos
================================================================================
"""

from __future__ import annotations

import json
import math
import os
import re
import sys
import time
from pathlib import Path
from typing import Any, Dict, List, Optional
import httpx
from dotenv import load_dotenv

# Carrega ambiente soberano
HUB_ROOT = Path("/home/doido/05_meu_hub_privado/ai-engineer-skills-hub")
load_dotenv(HUB_ROOT / ".env", override=True)
load_dotenv(Path("/home/doido/.env"), override=False)

# ==============================================================================
# 1. POOL DE CHAVES SOBERANAS (KEY-RING COM ROTAÇÃO E FAILOVER DINÂMICO)
# ==============================================================================
FIRECRAWL_KEYRING = [
    {
        "id": "key-01-primary",
        "key": os.getenv("FIRECRAWL_API_KEY", "fc-bf2cb5e768e34b1088ba4edaf7144e76"),
        "role": "Primária (Alta Performance)",
    },
    {
        "id": "key-02-backup",
        "key": os.getenv("API_1_FIRECRAWL_KEY", "fc-a034d6ae9909441b8ce02668af71e398"),
        "role": "Backup de Transbordo",
    },
    {
        "id": "key-03-reserve",
        "key": os.getenv("API_2_FIRECRAWL_BACKUP_KEY", "fc-74dd4c6fa47343be957c9ce0a25c854f"),
        "role": "Reserva Estratégica",
    },
]

# ==============================================================================
# 2. CALIBRAGEM EXTREMA DE PARÂMETROS DE RASPAGEM (ZERO BLOAT)
# ==============================================================================
EXTREME_SCRAPE_CONFIG = {
    # Formato otimizado para raciocínio de LLMs
    "formats": ["markdown", "links"],
    # Isola 100% o artigo/conteúdo real — deleta cabeçalhos, barras laterais, menus e rodapés
    "onlyMainContent": True,
    # Purga imagens inline em base64 que esgotam a janela de contexto
    "removeBase64Images": True,
    # Bloqueia anúncios, rastreadores e scripts pesados
    "blockAds": True,
    # Extrai tabelas e relatórios de PDFs automaticamente
    "parsePDF": True,
    # Resolução de proxy inteligente e evasão anti-bot
    "proxy": "stealth",
    # Ignora validações lentas de SSL/TLS
    "skipTlsVerification": True,
    # Cache do Firecrawl para reutilização e economia máxima de créditos (24h)
    "storeInCache": True,
    "maxAge": 86400000,
    # Tempo de espera adaptativo (0 para estático)
    "waitFor": 0,
}


class HardDevScraper:
    """Motor de raspagem no nível máximo de calibragem com fallback multichave."""

    def __init__(self, key_ring: List[Dict[str, str]] = FIRECRAWL_KEYRING):
        self.key_ring = key_ring
        self._current_idx = 0

    @property
    def current_key(self) -> str:
        return self.key_ring[self._current_idx]["key"]

    def _rotate_key(self):
        self._current_idx = (self._current_idx + 1) % len(self.key_ring)
        active = self.key_ring[self._current_idx]
        print(f"🔄 [Key-Ring] Rotacionando para: {active['id']} ({active['role']})", file=sys.stderr)

    def _get_headers(self, key: Optional[str] = None) -> Dict[str, str]:
        token = key or self.current_key
        return {
            "Authorization": f"Bearer {token}",
            "Content-Type": "application/json",
            "User-Agent": "AntigravityHardDev/3.0 (SovereignScraper)",
        }

    # ==========================================================================
    # 3. FILTRO DE ENTROPIA E PURGA DE BLOAT (MÁXIMA DENSIDADE DE TOKENS)
    # ==========================================================================
    @staticmethod
    def prune_content(text: str) -> str:
        """Purga ruídos de formatação, URLs rastreadas e caracteres repetitivos."""
        if not text:
            return ""
        # Remove parâmetros de rastreamento de URLs (utm_*, ref, etc.)
        text = re.sub(r'(\?|&)(utm_[a-z]+|ref|fbclid|gclid)=[a-zA-Z0-9_\-]+', '', text)
        # Remove tags de imagem sem conteúdo textual explicativo
        text = re.sub(r'!\[.*?\]\([^\)]+\)', '', text)
        # Normaliza espaçamentos e quebras de linha excessivas
        text = re.sub(r'[ \t]+', ' ', text)
        text = re.sub(r'\n{3,}', '\n\n', text)
        # Remove separadores repetitivos
        text = re.sub(r'[-=]{4,}', '---', text)
        return text.strip()

    # ==========================================================================
    # 4. OPERAÇÕES DE RASPAGEM, MAP E BUSCA
    # ==========================================================================
    def scrape(self, url: str, wait_for_spa: int = 0) -> Dict[str, Any]:
        """Raspagem pontual calibrada com tentativa automática em cascata nas chaves."""
        payload = dict(EXTREME_SCRAPE_CONFIG)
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

                    orig_tok = len(raw_md) // 4
                    clean_tok = len(cleaned_md) // 4
                    savings = round((1 - (clean_tok / max(1, orig_tok))) * 100, 1)

                    return {
                        "success": True,
                        "url": url,
                        "title": data.get("metadata", {}).get("title", ""),
                        "markdown": cleaned_md,
                        "links_found": len(data.get("links", [])),
                        "links": data.get("links", [])[:30],
                        "original_tokens": orig_tok,
                        "clean_tokens": clean_tok,
                        "token_savings": f"{savings}%",
                        "latency_ms": round((time.perf_counter() - t0) * 1000, 2),
                        "active_key": self.key_ring[self._current_idx]["id"],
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

    def map_site(self, url: str, search: Optional[str] = None) -> Dict[str, Any]:
        """Mapeia todas as rotas e URLs de um domínio sem baixar o conteúdo completo (econômico)."""
        payload: Dict[str, Any] = {"url": url}
        if search:
            payload["search"] = search

        t0 = time.perf_counter()
        with httpx.Client(timeout=30.0) as client:
            try:
                resp = client.post("https://api.firecrawl.dev/v1/map", headers=self._get_headers(), json=payload)
                resp.raise_for_status()
                data = resp.json()
                links = data.get("links", [])
                return {
                    "success": True,
                    "url": url,
                    "total_urls": len(links),
                    "urls": links,
                    "latency_ms": round((time.perf_counter() - t0) * 1000, 2),
                }
            except Exception as e:
                return {"success": False, "url": url, "error": str(e)}

    def search(self, query: str, limit: int = 5) -> Dict[str, Any]:
        """Busca neural web com extração e parsing instantâneo de conteúdo."""
        payload = {
            "query": query,
            "limit": limit,
            "scrapeOptions": {
                "formats": ["markdown"],
                "onlyMainContent": True,
                "removeBase64Images": True,
            },
        }

        t0 = time.perf_counter()
        with httpx.Client(timeout=35.0) as client:
            try:
                resp = client.post("https://api.firecrawl.dev/v2/search", headers=self._get_headers(), json=payload)
                resp.raise_for_status()
                data = resp.json().get("data", {})
                web_results = []
                for item in data.get("web", []):
                    content = self.prune_content(item.get("markdown", item.get("description", "")))
                    web_results.append({
                        "title": item.get("title"),
                        "url": item.get("url"),
                        "tokens": len(content) // 4,
                        "content": content[:4000],
                    })
                return {
                    "success": True,
                    "query": query,
                    "total": len(web_results),
                    "results": web_results,
                    "latency_ms": round((time.perf_counter() - t0) * 1000, 2),
                }
            except Exception as e:
                return {"success": False, "query": query, "error": str(e)}

    def check_all_balances(self) -> List[Dict[str, Any]]:
        """Verifica os créditos e status de saúde de todas as chaves do anel."""
        balances = []
        for entry in self.key_ring:
            k = entry["key"]
            try:
                with httpx.Client(timeout=10.0) as client:
                    resp = client.get(
                        "https://api.firecrawl.dev/v1/team/credit-usage",
                        headers={"Authorization": f"Bearer {k}"},
                    )
                    if resp.status_code == 200:
                        info = resp.json().get("data", {})
                        balances.append({
                            "id": entry["id"],
                            "role": entry["role"],
                            "key_mask": f"{k[:10]}...{k[-4:]}",
                            "remaining_credits": info.get("remaining_credits", 0),
                            "plan_credits": info.get("plan_credits", 0),
                            "period": f"{info.get('billing_period_start', '')[:10]} -> {info.get('billing_period_end', '')[:10]}",
                            "status": "OPERACIONAL (200 OK)",
                        })
                    else:
                        balances.append({
                            "id": entry["id"],
                            "role": entry["role"],
                            "key_mask": f"{k[:10]}...{k[-4:]}",
                            "status": f"ERRO {resp.status_code}",
                        })
            except Exception as e:
                balances.append({
                    "id": entry["id"],
                    "role": entry["role"],
                    "key_mask": f"{k[:10]}...{k[-4:]}",
                    "status": f"FALHA: {e}",
                })
        return balances


if __name__ == "__main__":
    scraper = HardDevScraper()

    cmd = sys.argv[1] if len(sys.argv) > 1 else "scrape"
    arg = sys.argv[2] if len(sys.argv) > 2 else "https://docs.firecrawl.dev"

    if cmd == "status":
        print("\n=== STATUS DO ANEL SOBERANO FIRECRAWL ===")
        for b in scraper.check_all_balances():
            print(f"[{b['id']}] {b['role']} | Chave: {b['key_mask']}")
            if "remaining_credits" in b:
                print(f"  └─ Créditos: {b['remaining_credits']} / {b['plan_credits']} | Ciclo: {b['period']} | {b['status']}")
            else:
                print(f"  └─ {b['status']}")
        print("=========================================\n")

    elif cmd == "map":
        print(f"[*] Mapeando rotas do site: {arg}")
        res = scraper.map_site(arg)
        print(f"[+] Total de URLs descobertas: {res.get('total_urls', 0)} ({res.get('latency_ms')} ms)")
        for u in res.get("urls", [])[:15]:
            print(f"  - {u}")

    elif cmd == "search":
        print(f"[*] Pesquisando e extraindo: '{arg}'")
        res = scraper.search(arg, limit=3)
        print(f"[+] Resultados: {res.get('total', 0)} ({res.get('latency_ms')} ms)")
        for r in res.get("results", []):
            print(f"\n--- {r['title']} ({r['tokens']} tokens) ---")
            print(f"URL: {r['url']}")
            print(r['content'][:300] + "...")

    else:
        print(f"[*] Executando raspagem com CALIBRAGEM MÁXIMA: {arg}")
        res = scraper.scrape(arg)
        print(f"[+] Sucesso: {res['success']} | Latência: {res.get('latency_ms')} ms | Chave: {res.get('active_key')}")
        print(f"[+] Tokens Otimizados: {res.get('clean_tokens')} (Economia de tokens: {res.get('token_savings')})")
        print(f"[+] Links extraídos: {res.get('links_found')}")
        print(f"\n[Prévia do Conteúdo Extraído (primeiros 300 caracteres)]:\n{res.get('markdown', '')[:300]}...")
