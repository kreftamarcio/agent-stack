"""
AUDITORIA EXTREMA DA MALHA DE RASPAGEM & APIS (LATAM REFERENCE UPGRADE)
======================================================================
Testa concorrentemente:
1. GitHub Search & Telemetry API (repositórios de ponta em Python)
2. Firecrawl API v1 (Scrape estruturado em Markdown)
3. Tavily API (Search & Extract com AI)
4. Exa AI (Neural Search & Deep Scraping)
5. Serper (Google Search SERP)
6. Local Stealth Engine (curl_cffi TLS Chrome 120 + selectolax + trafilatura)

Exporta métricas de latência, fidelidade e telemetria para o Hub.
"""

import asyncio
import json
import os
import time
from datetime import UTC, datetime
from typing import Any

import httpx
import trafilatura

# Local scraping modules
from curl_cffi import requests as cffi_requests
from dotenv import load_dotenv
from rich.console import Console
from rich.panel import Panel
from rich.table import Table
from selectolax.lexbor import LexborHTMLParser

load_dotenv("/home/doido/05_meu_hub_privado/ai-engineer-skills-hub/.env")
console = Console()

GITHUB_TOKEN = os.getenv("GH_TOKEN") or os.getenv("GITHUB_TOKEN")
FIRECRAWL_KEY = os.getenv("FIRECRAWL_API_KEY")
TAVILY_KEY = os.getenv("TAVILY_API_KEY")
EXA_KEY = os.getenv("EXA_API_KEY")
SERPER_KEY = os.getenv("SERPER_API_KEY")

AUDIT_RESULTS: list[dict[str, Any]] = []

async def audit_github():
    t0 = time.perf_counter()
    headers = {
        "Accept": "application/vnd.github.v3+json",
        "User-Agent": "Antigravity-Python-War-Tank/1.0"
    }
    if GITHUB_TOKEN:
        headers["Authorization"] = f"Bearer {GITHUB_TOKEN}"
        
    url = "https://api.github.com/search/repositories?q=language:python+stars:>1000+pushed:>2026-01-01&sort=stars&order=desc&per_page=5"
    async with httpx.AsyncClient(timeout=15.0) as client:
        try:
            r = await client.get(url, headers=headers)
            lat = round((time.perf_counter() - t0) * 1000, 2)
            if r.status_code == 200:
                data = r.json()
                items = [f"{x['full_name']} (★{x['stargazers_count']})" for x in data.get("items", [])[:3]]
                rate_limit = r.headers.get("x-ratelimit-remaining", "N/A")
                AUDIT_RESULTS.append({
                    "engine": "GitHub API v3",
                    "status": "ONLINE (200 OK)",
                    "latency_ms": lat,
                    "sample_output": f"{len(data.get('items', []))} repos | RateLimit: {rate_limit} | Top: {', '.join(items)}",
                    "fidelity": "Alta (Metadados Estruturados)",
                    "recommendation": "Extração contínua de releases e dependências AST"
                })
            else:
                AUDIT_RESULTS.append({
                    "engine": "GitHub API v3",
                    "status": f"HTTP {r.status_code}",
                    "latency_ms": lat,
                    "sample_output": r.text[:200],
                    "fidelity": "Falha",
                    "recommendation": "Verificar token de autenticação"
                })
        except Exception as e:
            AUDIT_RESULTS.append({
                "engine": "GitHub API v3",
                "status": "ERROR",
                "latency_ms": round((time.perf_counter() - t0) * 1000, 2),
                "sample_output": str(e),
                "fidelity": "Falha",
                "recommendation": "Verificar conectividade de rede"
            })

async def audit_firecrawl():
    t0 = time.perf_counter()
    url = "https://api.firecrawl.dev/v1/scrape"
    headers = {
        "Authorization": f"Bearer {FIRECRAWL_KEY}",
        "Content-Type": "application/json"
    }
    payload = {
        "url": "https://example.com",
        "formats": ["markdown"]
    }
    async with httpx.AsyncClient(timeout=20.0) as client:
        try:
            r = await client.post(url, headers=headers, json=payload)
            lat = round((time.perf_counter() - t0) * 1000, 2)
            if r.status_code == 200:
                data = r.json()
                md_len = len(data.get("data", {}).get("markdown", ""))
                AUDIT_RESULTS.append({
                    "engine": "Firecrawl API v1",
                    "status": "ONLINE (200 OK)",
                    "latency_ms": lat,
                    "sample_output": f"Scraped {md_len} chars em Markdown puro",
                    "fidelity": "Máxima (Render SPA + Anti-Bot)",
                    "recommendation": "Ideal para páginas com Cloudflare JS Challenge e SPAs pesadas"
                })
            else:
                AUDIT_RESULTS.append({
                    "engine": "Firecrawl API v1",
                    "status": f"HTTP {r.status_code}",
                    "latency_ms": lat,
                    "sample_output": r.text[:200],
                    "fidelity": "Falha",
                    "recommendation": "Verificar cota de créditos da chave"
                })
        except Exception as e:
            AUDIT_RESULTS.append({
                "engine": "Firecrawl API v1",
                "status": "ERROR",
                "latency_ms": round((time.perf_counter() - t0) * 1000, 2),
                "sample_output": str(e),
                "fidelity": "Falha",
                "recommendation": "Timeout ou endpoint indisponível"
            })

async def audit_tavily():
    t0 = time.perf_counter()
    url = "https://api.tavily.com/search"
    payload = {
        "api_key": TAVILY_KEY,
        "query": "top python ai engineering frameworks 2026",
        "search_depth": "basic",
        "max_results": 3,
        "include_answer": True
    }
    async with httpx.AsyncClient(timeout=15.0) as client:
        try:
            r = await client.post(url, json=payload)
            lat = round((time.perf_counter() - t0) * 1000, 2)
            if r.status_code == 200:
                data = r.json()
                results = len(data.get("results", []))
                has_answer = bool(data.get("answer"))
                AUDIT_RESULTS.append({
                    "engine": "Tavily AI Search",
                    "status": "ONLINE (200 OK)",
                    "latency_ms": lat,
                    "sample_output": f"{results} resultados | Resposta IA: {has_answer}",
                    "fidelity": "Alta (Extração Pronta para RAG)",
                    "recommendation": "Excelente para busca em tempo real com síntese embutida"
                })
            else:
                AUDIT_RESULTS.append({
                    "engine": "Tavily AI Search",
                    "status": f"HTTP {r.status_code}",
                    "latency_ms": lat,
                    "sample_output": r.text[:200],
                    "fidelity": "Falha",
                    "recommendation": "Verificar chave de API"
                })
        except Exception as e:
            AUDIT_RESULTS.append({
                "engine": "Tavily AI Search",
                "status": "ERROR",
                "latency_ms": round((time.perf_counter() - t0) * 1000, 2),
                "sample_output": str(e),
                "fidelity": "Falha",
                "recommendation": "Erro na requisição assíncrona"
            })

async def audit_exa():
    t0 = time.perf_counter()
    url = "https://api.exa.ai/search"
    headers = {
        "x-api-key": EXA_KEY,
        "Content-Type": "application/json"
    }
    payload = {
        "query": "high performance python compilers and ai kernels",
        "numResults": 3,
        "useAutoprompt": True
    }
    async with httpx.AsyncClient(timeout=15.0) as client:
        try:
            r = await client.post(url, headers=headers, json=payload)
            lat = round((time.perf_counter() - t0) * 1000, 2)
            if r.status_code == 200:
                data = r.json()
                res = len(data.get("results", []))
                titles = [x.get("title", "")[:30] for x in data.get("results", [])[:2]]
                AUDIT_RESULTS.append({
                    "engine": "Exa AI Neural Search",
                    "status": "ONLINE (200 OK)",
                    "latency_ms": lat,
                    "sample_output": f"{res} links semânticos | {', '.join(titles)}",
                    "fidelity": "Muito Alta (Busca Vetorial na Web)",
                    "recommendation": "Perfeita para discovery semântico de bibliotecas e papers"
                })
            else:
                AUDIT_RESULTS.append({
                    "engine": "Exa AI Neural Search",
                    "status": f"HTTP {r.status_code}",
                    "latency_ms": lat,
                    "sample_output": r.text[:200],
                    "fidelity": "Falha",
                    "recommendation": "Verificar créditos Exa"
                })
        except Exception as e:
            AUDIT_RESULTS.append({
                "engine": "Exa AI Neural Search",
                "status": "ERROR",
                "latency_ms": round((time.perf_counter() - t0) * 1000, 2),
                "sample_output": str(e),
                "fidelity": "Falha",
                "recommendation": "Erro de conexão Exa"
            })

async def audit_serper():
    t0 = time.perf_counter()
    url = "https://google.serper.dev/search"
    headers = {
        "X-API-KEY": SERPER_KEY,
        "Content-Type": "application/json"
    }
    payload = {
        "q": "site:github.com python ai agent frameworks 2026",
        "num": 3
    }
    async with httpx.AsyncClient(timeout=15.0) as client:
        try:
            r = await client.post(url, headers=headers, json=payload)
            lat = round((time.perf_counter() - t0) * 1000, 2)
            if r.status_code == 200:
                data = r.json()
                organic = len(data.get("organic", []))
                AUDIT_RESULTS.append({
                    "engine": "Serper (Google SERP)",
                    "status": "ONLINE (200 OK)",
                    "latency_ms": lat,
                    "sample_output": f"{organic} resultados orgânicos Google indexados",
                    "fidelity": "Alta (Google SERP Direta)",
                    "recommendation": "Ideal para monitoramento de indexação e ranking"
                })
            else:
                AUDIT_RESULTS.append({
                    "engine": "Serper (Google SERP)",
                    "status": f"HTTP {r.status_code}",
                    "latency_ms": lat,
                    "sample_output": r.text[:200],
                    "fidelity": "Falha",
                    "recommendation": "Verificar créditos Serper"
                })
        except Exception as e:
            AUDIT_RESULTS.append({
                "engine": "Serper (Google SERP)",
                "status": "ERROR",
                "latency_ms": round((time.perf_counter() - t0) * 1000, 2),
                "sample_output": str(e),
                "fidelity": "Falha",
                "recommendation": "Erro na conexão Serper"
            })

def audit_local_stealth():
    t0 = time.perf_counter()
    target_url = "https://news.ycombinator.com"
    try:
        # Impersona Chrome 120 com handshake TLS real em C puro
        res = cffi_requests.get(target_url, impersonate="chrome120", timeout=10)
        fetch_lat = round((time.perf_counter() - t0) * 1000, 2)
        
        # Lexbor Zero-Copy Parsing
        t_parse = time.perf_counter()
        parser = LexborHTMLParser(res.text)
        story_titles = [node.text(strip=True) for node in parser.css(".titleline > a")][:3]
        parse_lat = round((time.perf_counter() - t_parse) * 1000, 3)
        
        # Trafilatura Clean Markdown Extraction
        t_traf = time.perf_counter()
        _ = trafilatura.extract(res.text, favor_precision=True)
        traf_lat = round((time.perf_counter() - t_traf) * 1000, 3)
        
        total_lat = round((time.perf_counter() - t0) * 1000, 2)
        AUDIT_RESULTS.append({
            "engine": "Local Stealth C/Rust Engine",
            "status": f"ONLINE ({res.status_code} OK)",
            "latency_ms": total_lat,
            "sample_output": f"C-Fetch: {fetch_lat}ms | Lexbor: {parse_lat}ms | Trafilatura: {traf_lat}ms | {len(story_titles)} headlines",
            "fidelity": "Extrema (Zero-Copy C & Custo $0)",
            "recommendation": "Motor principal primário: bypass Cloudflare sem gastar créditos de API"
        })
    except Exception as e:
        AUDIT_RESULTS.append({
            "engine": "Local Stealth C/Rust Engine",
            "status": "ERROR",
            "latency_ms": round((time.perf_counter() - t0) * 1000, 2),
            "sample_output": str(e),
            "fidelity": "Falha",
            "recommendation": "Revisar libcurl e dependências de C"
        })

async def main():
    console.print(Panel("[bold green]INICIANDO AUDITORIA CONCORRENTE DA MALHA DE APIS DE RASPAGEM & GITHUB[/bold green]", expand=False))
    
    # Executa a auditoria local síncrona
    audit_local_stealth()
    
    # Executa as chamadas remotas de API de forma assíncrona concorrente
    await asyncio.gather(
        audit_github(),
        audit_firecrawl(),
        audit_tavily(),
        audit_exa(),
        audit_serper(),
    )
    
    # Ordenar por menor latência
    AUDIT_RESULTS.sort(key=lambda x: x["latency_ms"])
    
    table = Table(title="Resultados da Auditoria da Malha de Extração (Benchmark de Latência & Fidelidade)")
    table.add_column("Motor / Provedor", style="cyan", no_wrap=True)
    table.add_column("Status", style="bold")
    table.add_column("Latência (ms)", justify="right", style="magenta")
    table.add_column("Fidelidade Técnica", style="green")
    table.add_column("Amostra de Extração / Telemetria", style="yellow")
    table.add_column("Diretriz Tática", style="white")
    
    for r in AUDIT_RESULTS:
        status_color = "green" if "ONLINE" in r["status"] else "red"
        table.add_row(
            r["engine"],
            f"[{status_color}]{r['status']}[/{status_color}]",
            f"{r['latency_ms']:.1f}",
            r["fidelity"],
            r["sample_output"],
            r["recommendation"]
        )
        
    console.print(table)
    
    output_path = "/home/doido/05_meu_hub_privado/ai-engineer-skills-hub/scraping_mesh_audit.json"
    with open(output_path, "w", encoding="utf-8") as f:
        json.dump({
            "audit_timestamp": datetime.now(UTC).isoformat(),
            "total_engines_audited": len(AUDIT_RESULTS),
            "all_online": all("ONLINE" in r["status"] for r in AUDIT_RESULTS),
            "results": AUDIT_RESULTS
        }, f, indent=2, ensure_ascii=False)
        
    console.print(f"\n[bold green]✓ Relatório de telemetria salvo em:[/bold green] {output_path}")

if __name__ == "__main__":
    asyncio.run(main())

