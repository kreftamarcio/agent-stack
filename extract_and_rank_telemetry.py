"""
TELEMETRY EXTRACTION, SCRAPING & QUANTITATIVE RANKING PIPELINE
==============================================================
Empirical Software Engineering & Telemetry Analysis Pipeline
Stack: httpx[http2], selectolax.lexbor, polars, pydantic v2
"""

import asyncio
import json
import math
import os
import re
from datetime import datetime, timezone
from typing import Any, Dict, List, Optional

import httpx
from dotenv import load_dotenv
from pydantic import BaseModel, Field
from selectolax.lexbor import LexborHTMLParser
import polars as pl

load_dotenv()

# ==============================================================================
# 1. Pydantic Schemas for Strict Telemetry Integrity
# ==============================================================================
class PyPITelemetry(BaseModel):
    package_name: str
    version: str
    requires_python: Optional[str] = None
    classifiers: List[str] = Field(default_factory=list)
    has_rust: bool = False
    has_cpp_c: bool = False
    has_manylinux: bool = False
    has_wheel: bool = False
    total_releases: int = 0
    last_release_date: Optional[str] = None
    license: Optional[str] = None
    home_page: Optional[str] = None
    summary: Optional[str] = None

class GitHubTelemetry(BaseModel):
    repo_full_name: str
    stars: int = 0
    forks: int = 0
    open_issues: int = 0
    created_at: str
    pushed_at: str
    age_days: float = 1.0
    days_since_push: float = 0.0
    has_wiki: bool = False
    archived: bool = False

class RawCandidate(BaseModel):
    package_name: str
    repo_name: str
    category: str
    pypi: Optional[PyPITelemetry] = None
    github: Optional[GitHubTelemetry] = None
    hn_mentions: int = 0
    trending_daily: bool = False
    trending_weekly: bool = False

# ==============================================================================
# 2. Candidate Taxonomical Seeds
# ==============================================================================
TARGET_CANDIDATES = [
    # 1. AI Engineering, Agentic Harnesses & LLM Inference
    {"package": "vllm", "repo": "vllm-project/vllm", "category": "AI Engineering & Inference"},
    {"package": "sglang", "repo": "sgl-project/sglang", "category": "AI Engineering & Inference"},
    {"package": "instructor", "repo": "jxnl/instructor", "category": "AI Engineering & Inference"},
    {"package": "litellm", "repo": "BerriAI/litellm", "category": "AI Engineering & Inference"},
    {"package": "outlines", "repo": "dottxt-ai/outlines", "category": "AI Engineering & Inference"},
    {"package": "mcp", "repo": "modelcontextprotocol/python-sdk", "category": "AI Engineering & Inference"},
    {"package": "langfuse", "repo": "langfuse/langfuse-python", "category": "AI Engineering & Inference"},

    # 2. High-Performance Data Engineering & Vetorização
    {"package": "polars", "repo": "pola-rs/polars", "category": "High-Performance Data & Vectors"},
    {"package": "duckdb", "repo": "duckdb/duckdb", "category": "High-Performance Data & Vectors"},
    {"package": "getdaft", "repo": "Eventual-Inc/Daft", "category": "High-Performance Data & Vectors"},
    {"package": "lancedb", "repo": "lancedb/lancedb", "category": "High-Performance Data & Vectors"},
    {"package": "pyarrow", "repo": "apache/arrow", "category": "High-Performance Data & Vectors"},

    # 3. Developer Tooling, Compilers & Static Analysis
    {"package": "ruff", "repo": "astral-sh/ruff", "category": "Developer Tooling & Compilers"},
    {"package": "uv", "repo": "astral-sh/uv", "category": "Developer Tooling & Compilers"},
    {"package": "mypy", "repo": "python/mypy", "category": "Developer Tooling & Compilers"},
    {"package": "marimo", "repo": "marimo-team/marimo", "category": "Developer Tooling & Compilers"},
    {"package": "pyright", "repo": "microsoft/pyright", "category": "Developer Tooling & Compilers"},

    # 4. Async Systems, Web Frameworks & Distributed Compute
    {"package": "granian", "repo": "emmett-framework/granian", "category": "Async Systems & Compute"},
    {"package": "litestar", "repo": "litestar-org/litestar", "category": "Async Systems & Compute"},
    {"package": "fastapi", "repo": "fastapi/fastapi", "category": "Async Systems & Compute"},
    {"package": "robyn", "repo": "sparckles/robyn", "category": "Async Systems & Compute"},
    {"package": "temporalio", "repo": "temporalio/sdk-python", "category": "Async Systems & Compute"},
    {"package": "anyio", "repo": "agronholm/anyio", "category": "Async Systems & Compute"},
]

# ==============================================================================
# 3. Multi-Source Scraping & Telemetry Extraction Engine
# ==============================================================================
class TelemetryCollector:
    def __init__(self):
        self.gh_token = os.getenv("GITHUB_TOKEN") or os.getenv("GH_TOKEN") or os.getenv("KREFTAMARCIO_GH_TOKEN")
        self.headers_gh = {
            "Accept": "application/vnd.github.v3+json",
            "User-Agent": "Antigravity-Telemetry-Pipeline/1.0",
        }
        if self.gh_token:
            self.headers_gh["Authorization"] = f"Bearer {self.gh_token}"

        self.client: Optional[httpx.AsyncClient] = None
        self.trending_daily_repos: set[str] = set()
        self.trending_weekly_repos: set[str] = set()
        self.hn_mention_counts: Dict[str, int] = {}

    async def __aenter__(self):
        limits = httpx.Limits(max_keepalive_connections=20, max_connections=40)
        self.client = httpx.AsyncClient(
            http2=True,
            limits=limits,
            timeout=15.0,
            headers={"User-Agent": "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36"}
        )
        return self

    async def __aexit__(self, exc_type, exc_val, exc_tb):
        if self.client:
            await self.client.aclose()

    async def scrape_github_trending(self):
        """Scrapes daily and weekly GitHub trending Python repositories using Lexbor."""
        urls = [
            ("daily", "https://github.com/trending/python?since=daily"),
            ("weekly", "https://github.com/trending/python?since=weekly"),
        ]
        for period, url in urls:
            try:
                res = await self.client.get(url)
                if res.status_code == 200:
                    parser = LexborHTMLParser(res.text)
                    for a in parser.css("article.Box-row h2 a"):
                        href = a.attributes.get("href", "").strip().strip("/")
                        if href:
                            if period == "daily":
                                self.trending_daily_repos.add(href.lower())
                            else:
                                self.trending_weekly_repos.add(href.lower())
                    print(f"✅ [Scraping] GitHub Trending {period}: {len(self.trending_daily_repos if period=='daily' else self.trending_weekly_repos)} repos capturados.")
            except Exception as e:
                print(f"⚠️ [Scraping Warning] Trending {period} erro: {e}")

    async def fetch_hn_signals(self):
        """Fetches Hacker News technical mention frequencies via Algolia API."""
        try:
            url = "https://hn.algolia.com/api/v1/search_by_date?query=python&tags=story&hitsPerPage=100"
            res = await self.client.get(url)
            if res.status_code == 200:
                data = res.json()
                for hit in data.get("hits", []):
                    title = (hit.get("title") or "").lower()
                    for item in TARGET_CANDIDATES:
                        pkg = item["package"].lower()
                        if re.search(rf"\b{pkg}\b", title):
                            self.hn_mention_counts[pkg] = self.hn_mention_counts.get(pkg, 0) + 1
                print(f"✅ [Telemetry] Hacker News signals agregados para {len(self.hn_mention_counts)} pacotes.")
        except Exception as e:
            print(f"⚠️ [HN Warning] Erro coletando Algolia HN: {e}")

    async def fetch_pypi_telemetry(self, package_name: str) -> Optional[PyPITelemetry]:
        """Fetches and audits PyPI package JSON telemetry."""
        url = f"https://pypi.org/pypi/{package_name}/json"
        try:
            res = await self.client.get(url)
            if res.status_code == 200:
                data = res.json()
                info = data.get("info", {})
                releases = data.get("releases", {})
                urls = data.get("urls", [])

                classifiers = info.get("classifiers", [])
                classifiers_str = " ".join(classifiers).lower()
                urls_str = " ".join([u.get("filename", "") for u in urls]).lower()

                has_rust = "rust" in classifiers_str or "maturin" in urls_str or "pyo3" in urls_str
                has_cpp_c = any(x in classifiers_str for x in ["c++", "c "]) or any(x in urls_str for x in ["cp3", "abi3", "nanobind", "pybind11"])
                has_manylinux = "manylinux" in urls_str
                has_wheel = any(u.get("packagetype") == "bdist_wheel" for u in urls)

                # Determine last release date
                upload_times = [u.get("upload_time_iso_8601") for u in urls if u.get("upload_time_iso_8601")]
                last_rel_date = max(upload_times) if upload_times else None

                return PyPITelemetry(
                    package_name=package_name,
                    version=info.get("version", "0.0.0"),
                    requires_python=info.get("requires_python"),
                    classifiers=classifiers,
                    has_rust=has_rust,
                    has_cpp_c=has_cpp_c,
                    has_manylinux=has_manylinux,
                    has_wheel=has_wheel,
                    total_releases=len(releases),
                    last_release_date=last_rel_date,
                    license=info.get("license"),
                    home_page=info.get("home_page") or info.get("project_url"),
                    summary=info.get("summary")
                )
        except Exception as e:
            print(f"⚠️ [PyPI Error] {package_name}: {e}")
        return None

    async def fetch_github_telemetry(self, repo_full_name: str) -> Optional[GitHubTelemetry]:
        """Fetches GitHub repository telemetry using GitHub REST API v3."""
        url = f"https://api.github.com/repos/{repo_full_name}"
        try:
            res = await self.client.get(url, headers=self.headers_gh)
            if res.status_code == 200:
                data = res.json()
                created_dt = datetime.fromisoformat(data["created_at"].replace("Z", "+00:00"))
                pushed_dt = datetime.fromisoformat(data["pushed_at"].replace("Z", "+00:00"))
                now = datetime.now(timezone.utc)

                age_days = max(1.0, (now - created_dt).total_seconds() / 86400.0)
                days_since_push = max(0.0, (now - pushed_dt).total_seconds() / 86400.0)

                return GitHubTelemetry(
                    repo_full_name=repo_full_name,
                    stars=data.get("stargazers_count", 0),
                    forks=data.get("forks_count", 0),
                    open_issues=data.get("open_issues_count", 0),
                    created_at=data["created_at"],
                    pushed_at=data["pushed_at"],
                    age_days=age_days,
                    days_since_push=days_since_push,
                    has_wiki=data.get("has_wiki", False),
                    archived=data.get("archived", False)
                )
            elif res.status_code == 403:
                print(f"⚠️ [GH Rate-Limit] 403 ao inspecionar {repo_full_name}")
        except Exception as e:
            print(f"⚠️ [GH Error] {repo_full_name}: {e}")
        return None

    async def collect_all(self) -> List[RawCandidate]:
        """Orchestrates async collection via TaskGroup."""
        await self.scrape_github_trending()
        await self.fetch_hn_signals()

        results: List[RawCandidate] = []

        async with asyncio.TaskGroup() as tg:
            pypi_tasks = [tg.create_task(self.fetch_pypi_telemetry(c["package"])) for c in TARGET_CANDIDATES]
            gh_tasks = [tg.create_task(self.fetch_github_telemetry(c["repo"])) for c in TARGET_CANDIDATES]

        for idx, c in enumerate(TARGET_CANDIDATES):
            pypi_res = pypi_tasks[idx].result()
            gh_res = gh_tasks[idx].result()
            repo_lower = c["repo"].lower()

            candidate = RawCandidate(
                package_name=c["package"],
                repo_name=c["repo"],
                category=c["category"],
                pypi=pypi_res,
                github=gh_res,
                hn_mentions=self.hn_mention_counts.get(c["package"].lower(), 0),
                trending_daily=repo_lower in self.trending_daily_repos,
                trending_weekly=repo_lower in self.trending_weekly_repos
            )
            results.append(candidate)

        return results

# ==============================================================================
# 4. Polars Vectorized Mathematical Scoring Engine (Composite Tech Score)
# ==============================================================================
def compute_scores_and_rank(candidates: List[RawCandidate]) -> pl.DataFrame:
    records = []
    for c in candidates:
        if not c.github or not c.pypi:
            continue

        stars = c.github.stars
        age_days = c.github.age_days
        days_since_push = c.github.days_since_push
        open_issues = c.github.open_issues
        forks = c.github.forks

        # 1. dS/dt: Velocity ponderada logaritmicamente pela idade
        ds_dt = stars / math.log2(age_days + 2.0)

        # 2. d2D/dt2: Aceleração recente (releases + menções + trending boost)
        trending_boost = (2.0 if c.trending_daily else 0.0) + (1.5 if c.trending_weekly else 0.0)
        d2d_dt2 = (c.hn_mentions * 2.0) + (math.log10(c.pypi.total_releases + 1.0) * 1.5) + trending_boost

        # 3. Native_accel: Rust (1.0), C/C++ (0.8), Wheels manylinux (0.4), Pure Python (0.1)
        if c.pypi.has_rust:
            native_accel = 1.0
            stack = "Rust / PyO3"
        elif c.pypi.has_cpp_c:
            native_accel = 0.85
            stack = "C/C++ Native"
        elif c.pypi.has_manylinux:
            native_accel = 0.60
            stack = "Compiled C-Ext"
        else:
            native_accel = 0.20
            stack = "Pure Python"

        # 4. Modernity_score: Python >=3.12 support, classifiers, typings
        req_py = c.pypi.requires_python or ""
        supports_modern_py = any(v in req_py for v in [">=3.10", ">=3.11", ">=3.12", ">=3.13"]) or (not req_py)
        has_typing = any("typing" in cls.lower() or "typed" in cls.lower() for cls in c.pypi.classifiers)
        modernity = (1.0 if supports_modern_py else 0.5) + (0.5 if has_typing else 0.2) + (0.3 if c.pypi.has_wheel else 0.0)

        # 5. TechDebt_ratio: ratio de issues abertas por estrela e estagnação de push
        tech_debt = (open_issues / max(1.0, float(stars))) * (1.0 + (days_since_push / 30.0))

        records.append({
            "package": c.package_name,
            "repo": c.repo_name,
            "category": c.category,
            "version": c.pypi.version,
            "stars": stars,
            "forks": forks,
            "open_issues": open_issues,
            "stack": stack,
            "ds_dt": ds_dt,
            "d2d_dt2": d2d_dt2,
            "native_accel": native_accel,
            "modernity": modernity,
            "tech_debt": tech_debt,
            "days_since_push": days_since_push,
            "total_releases": c.pypi.total_releases,
            "url": f"https://github.com/{c.repo_name}"
        })

    df = pl.DataFrame(records)

    # Vetorização e Z-Scores com Polars
    # S_total = w1*(z_ds_dt) + w2*(z_d2d) + w3*(z_native) + w4*(z_modernity) - w5*(z_debt)
    def z_score(col_name: str) -> pl.Expr:
        mean = pl.col(col_name).mean()
        std = pl.col(col_name).std()
        return (pl.col(col_name) - mean) / (std + 1e-6)

    df_scored = df.with_columns([
        z_score("ds_dt").alias("z_ds_dt"),
        z_score("d2d_dt2").alias("z_d2d_dt2"),
        z_score("native_accel").alias("z_native"),
        z_score("modernity").alias("z_modernity"),
        z_score("tech_debt").alias("z_tech_debt"),
    ]).with_columns(
        (
            0.30 * pl.col("z_ds_dt") +
            0.20 * pl.col("z_d2d_dt2") +
            0.20 * pl.col("z_native") +
            0.20 * pl.col("z_modernity") -
            0.10 * pl.col("z_tech_debt")
        ).alias("raw_score")
    )

    # Normalizar escala de 0 a 100
    min_score = df_scored["raw_score"].min()
    max_score = df_scored["raw_score"].max()
    df_final = df_scored.with_columns(
        (((pl.col("raw_score") - min_score) / (max_score - min_score + 1e-6)) * 100.0).round(2).alias("composite_score")
    ).sort("composite_score", descending=True)

    return df_final

# ==============================================================================
# 5. Main Execution Entrypoint
# ==============================================================================
async def main():
    print("=" * 70)
    print("🚀 INICIANDO PIPELINE AUTÔNOMO DE TELEMETRIA E SCRAPING DE ALTA PERFORMANCE")
    print("=" * 70)

    async with TelemetryCollector() as collector:
        candidates = await collector.collect_all()

    print(f"\n📊 Total de bibliotecas inspecionadas com sucesso: {len(candidates)}")
    df_ranked = compute_scores_and_rank(candidates)

    output_path = "/home/doido/05_meu_hub_privado/ai-engineer-skills-hub/top_python_libs_telemetry.json"
    
    # Exportar JSON estruturado auditável
    export_data = {
        "metadata": {
            "execution_timestamp": datetime.now(timezone.utc).isoformat(),
            "sample_size": len(df_ranked),
            "weights": {"w1_ds_dt": 0.30, "w2_d2d_dt2": 0.20, "w3_native": 0.20, "w4_modernity": 0.20, "w5_tech_debt": 0.10}
        },
        "ranking": df_ranked.select([
            "package", "repo", "category", "composite_score", "stack", "version",
            "stars", "forks", "open_issues", "ds_dt", "url"
        ]).to_dicts()
    }

    with open(output_path, "w", encoding="utf-8") as f:
        json.dump(export_data, f, indent=2, ensure_ascii=False)

    print(f"💾 Artefato salvo com sucesso em: {output_path}")
    print("\n🏆 TOP 10 GERAL NO ESTADO DA ARTE HOJE:")
    print(df_ranked.select(["package", "category", "composite_score", "stack", "stars", "ds_dt"]).head(10))

if __name__ == "__main__":
    asyncio.run(main())

