"""
EXTREME STEALTH CRAWL
=====================
High-performance C/Rust-backed web scraping and crawling engine with:
1. Native TLS/JA3/JA4 impersonation via curl_cffi.
2. Zero-copy Lexbor C HTML parsing via selectolax.
3. Clean markdown extraction via trafilatura.
4. Intelligent Mesh Fallback (Local -> Firecrawl -> Tavily -> Exa).
"""

from .crawler import AsyncStealthCrawler, ScrapedPage, StealthCrawler
from .mesh import ScrapingMeshRouter
from .parser import FastHTMLDoc

__all__ = [
    "StealthCrawler",
    "AsyncStealthCrawler",
    "ScrapedPage",
    "FastHTMLDoc",
    "ScrapingMeshRouter",
]
