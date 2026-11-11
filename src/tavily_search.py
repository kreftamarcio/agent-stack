"""
Tavily Search & Web Extraction Module
Integrated with Sovereign LLM Hub & Antigravity Ecosystem.
"""

import os
from typing import Dict, Any, List, Optional
from tavily import TavilyClient

# Security: key is read only from the environment (.env, never committed)
TAVILY_API_KEY = os.getenv("TAVILY_API_KEY", "")


def get_tavily_client(api_key: Optional[str] = None) -> TavilyClient:
    """Returns an authenticated TavilyClient instance."""
    key = api_key or TAVILY_API_KEY
    return TavilyClient(api_key=key)


def search_web(
    query: str,
    search_depth: str = "advanced",
    include_answer: str = "advanced",
    max_results: int = 5,
    **kwargs
) -> Dict[str, Any]:
    """
    Perform deep web search with AI synthesized answer.
    """
    client = get_tavily_client()
    return client.search(
        query=query,
        search_depth=search_depth,
        include_answer=include_answer,
        max_results=max_results,
        **kwargs
    )


def extract_urls(urls: List[str], **kwargs) -> Dict[str, Any]:
    """
    Extract clean markdown/text content from a list of URLs.
    """
    client = get_tavily_client()
    return client.extract(urls=urls, **kwargs)


def crawl_site(url: str, extract_depth: str = "advanced", **kwargs) -> Dict[str, Any]:
    """
    Crawl site and extract multi-page content.
    """
    client = get_tavily_client()
    return client.crawl(url=url, extract_depth=extract_depth, **kwargs)


if __name__ == "__main__":
    print("[Tavily] Testing integration...")
    res = search_web("Google Gemini Antigravity IDE", max_results=2)
    print("[Tavily] Answer:", res.get("answer"))
    print(f"[Tavily] Sources found: {len(res.get('results', []))}")

