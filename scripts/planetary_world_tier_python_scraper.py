"""
🚀 PLANETARY WORLD-TIER PYTHON SCRAPER & INTELLIGENCE RADAR (2026)
==================================================================
Varredura Planetária Exaustiva das Melhores Bibliotecas Python do Mundo:
- 🪐 MARTE, ESPAÇO PROFUNDO & ASTROFÍSICA (NASA JPL, JWST, ESA, NAIF)
- 🧠 ENGENHARIA DE PROMPT, COMPILAÇÃO & KV-CACHE (DSPy, Outlines, SGLang, vLLM)
- ⚡ COMPILADORES, JIT & KERNELS C/RUST/GPU (Triton, Numba, PyO3, JAX, PyTorch)
- 📊 MOTORES ANALÍTICOS ZERO-COPY & ASYNC DE BAIXA LATÊNCIA (Polars, DuckDB, Arrow, uvloop)
- ⚛️ COMPUTAÇÃO QUÂNTICA & ROBÓTICA AUTÔNOMA (Qiskit, OpenPilot, SciPy)

Fontes:
- GitHub REST API v3 Concorrente (AST, Stars, Languages, Topics)
- Exa AI Neural Search (Embeddings PhD)
- Tavily AI Search (Síntese Factual de Fronteira)
- DuckDB & Polars (Ingestão Analítica Direta)
"""

from __future__ import annotations

import asyncio
import json
import os
import sys
import time
from dataclasses import asdict, dataclass
from datetime import datetime, timezone
from pathlib import Path
from typing import Any, List, Optional

import duckdb
import httpx
from dotenv import load_dotenv

HUB_DIR = Path("/home/doido/05_meu_hub_privado/ai-engineer-skills-hub")
load_dotenv(HUB_DIR / ".env", override=False)
load_dotenv(Path("/home/doido/.env"), override=False)

GITHUB_TOKEN = os.getenv("GITHUB_TOKEN") or os.getenv("GH_TOKEN") or ""
EXA_API_KEY = os.getenv("EXA_API_KEY") or ""
TAVILY_API_KEY = os.getenv("TAVILY_API_KEY") or ""
DB_PATH = HUB_DIR / "router_telemetry.duckdb"
OUTPUT_JSON = HUB_DIR / "planetary_world_tier_intel.json"
DOSSIER_PATH = HUB_DIR / "DOSSIE_PLANETARIO_PYTHON_WORLD_TIER.md"

WORLD_TIER_REPOS = [
    # 1. MARTE & ESPAÇO PROFUNDO
    {"repo": "nasa-jpl/rosa", "category": "Marte & Espaço", "role": "NASA JPL Mars Rover & Robotics AI Agent (ROS1/ROS2)"},
    {"repo": "AndrewAnnex/SpiceyPy", "category": "Marte & Espaço", "role": "NASA SPICE Toolkit em Python p/ Trajetórias Marcianas"},
    {"repo": "nasa/fprime", "category": "Marte & Espaço", "role": "NASA JPL Mars Helicopter (Ingenuity) Flight Software"},
    {"repo": "spacetelescope/jwst", "category": "Marte & Espaço", "role": "Pipeline Científico do Telescópio James Webb (NASA/ESA)"},
    {"repo": "poliastro/poliastro", "category": "Marte & Espaço", "role": "Mecânica Orbital & Transferências Interplanetárias"},
    {"repo": "astropy/astropy", "category": "Marte & Espaço", "role": "Infraestrutura Astronômica Fundamental"},

    # 2. ENGENHARIA DE PROMPT & RUNTIMES LLM
    {"repo": "stanfordnlp/dspy", "category": "Engenharia de Prompt", "role": "Compilação Declarativa de Prompts (MIPROv2)"},
    {"repo": "dottxt-ai/outlines", "category": "Engenharia de Prompt", "role": "Geração Guiada por Autômatos Finitos (FSM) & JSON Schema"},
    {"repo": "jxnl/instructor", "category": "Engenharia de Prompt", "role": "Validação Estruturada com Pydantic v2 & Loops de Correção"},
    {"repo": "sgl-project/sglang", "category": "Engenharia de Prompt", "role": "RadixAttention, Reuso de KV-Cache & Multi-Turn Serving"},
    {"repo": "vllm-project/vllm", "category": "Engenharia de Prompt", "role": "PagedAttention & Inferência de Ultra-Alto Throughput"},
    {"repo": "guidance-ai/guidance", "category": "Engenharia de Prompt", "role": "Restrição Gramatical de Tokens em Nível de Parser CFG"},
    {"repo": "microsoft/autogen", "category": "Engenharia de Prompt", "role": "Orquestração de Agentes Multi-Especialistas Conversacionais"},
    {"repo": "run-llama/llama_index", "category": "Engenharia de Prompt", "role": "Framework de Estruturação de Dados para LLMs & RAG"},

    # 3. COMPILADORES, JIT & KERNELS GPU/C/RUST
    {"repo": "openai/triton", "category": "Compiladores & Kernels", "role": "Linguagem e Compilador de GPU em Python para Deep Learning"},
    {"repo": "numba/numba", "category": "Compiladores & Kernels", "role": "Compilador JIT com Backend LLVM para Código Numérico"},
    {"repo": "pydantic/pydantic-core", "category": "Compiladores & Kernels", "role": "Motor de Validação em Rust de Altíssima Velocidade"},
    {"repo": "jax-ml/jax", "category": "Compiladores & Kernels", "role": "Diferenciação Automática e Compilação XLA em TPU/GPU"},
    {"repo": "pytorch/pytorch", "category": "Compiladores & Kernels", "role": "Framework de Deep Learning com TorchDynamo & Inductor"},
    {"repo": "taichi-dev/taichi", "category": "Compiladores & Kernels", "role": "Compilação Diferenciável para Simulação Física e Gráficos"},

    # 4. MOTORES ANALÍTICOS ZERO-COPY & ASYNC
    {"repo": "pola-rs/polars", "category": "Dados & Concorrência", "role": "DataFrames em Rust com Memória Apache Arrow Zero-Copy"},
    {"repo": "duckdb/duckdb", "category": "Dados & Concorrência", "role": "Banco Analítico OLAP Colunar In-Process"},
    {"repo": "apache/arrow", "category": "Dados & Concorrência", "role": "Padrão Universal de Memória Colunar Compartilhada"},
    {"repo": "MagicStack/uvloop", "category": "Dados & Concorrência", "role": "Loop de Eventos Asyncio Ultrarrápido em C (libuv)"},
    {"repo": "tiangolo/fastapi", "category": "Dados & Concorrência", "role": "Framework Web Moderno Baseado em Tipos e Async"},
    {"repo": "ray-project/ray", "category": "Dados & Concorrência", "role": "Sistema Distribuído para Escalabilidade de IA e Python"},

    # 5. COMPUTAÇÃO QUÂNTICA & ROBÓTICA AUTÔNOMA
    {"repo": "qiskit/qiskit", "category": "Quântica & Robótica", "role": "SDK de Computação Quântica em Nível de Circuito e Pulsos (IBM)"},
    {"repo": "commaai/openpilot", "category": "Quântica & Robótica", "role": "Sistema Operacional e Agente de Direção Autônoma"},
    {"repo": "scipy/scipy", "category": "Quântica & Robótica", "role": "Algoritmos Científicos Fundamentais em C/Fortran/Python"},
    {"repo": "sympy/sympy", "category": "Quântica & Robótica", "role": "Álgebra Computacional e Cálculo Simbólico Exato"}
]

@dataclass
class WorldRepoIntel:
    repo: str
    category: str
    role: str
    stars: int
    forks: int
    description: str
    primary_language: str
    languages: List[str]
    has_native_acceleration: bool
    license: str
    architectural_dna: str
    world_impact: str

async def fetch_repo(item: dict[str, str], client: httpx.AsyncClient, sem: asyncio.Semaphore) -> Optional[WorldRepoIntel]:
    repo = item["repo"]
    url = f"https://api.github.com/repos/{repo}"
    headers = {"Accept": "application/vnd.github+json"}
    if GITHUB_TOKEN:
        headers["Authorization"] = f"Bearer {GITHUB_TOKEN}"

    async with sem:
        try:
            r = await client.get(url, headers=headers, timeout=12.0)
            if r.status_code != 200:
                print(f"⚠️ [{r.status_code}] GitHub: {repo}")
                return None
            data = r.json()

            # Linguagens
            r_lang = await client.get(f"{url}/languages", headers=headers, timeout=8.0)
            lang_data = r_lang.json() if r_lang.status_code == 200 else {}
            lang_list = list(lang_data.keys())[:5]
            has_native = any(l in ["C", "C++", "Rust", "CUDA", "Cython"] for l in lang_list)

            lic_name = (data.get("license") or {}).get("spdx_id") or "Open Source"

            # DNA Arquitetural
            if "triton" in repo:
                dna = "Compilação de código Python diretamente para kernels PTX/SASS de GPU com fusão de operadores."
                impact = "Permite criar kernels customizados mais rápidos que CUDA sem escrever C++."
            elif "polars" in repo:
                dna = "Motor de execução paralela multithread em Rust com vetores Apache Arrow."
                impact = "Substitui pandas com ganhos de velocidade de 10x a 100x e consumo de memória mínimo."
            elif "qiskit" in repo:
                dna = "Transpilação de circuitos quânticos para hardware físico real via Python e C++."
                impact = "Espinha dorsal da programação de computadores quânticos supraconduzidos."
            elif "openpilot" in repo:
                dna = "Pipeline de visão computacional em tempo real e controle atuador em C++/Python."
                impact = "Mais de 100 milhões de milhas autônomas guiadas por código Python e redes neurais."
            elif "vllm" in repo:
                dna = "PagedAttention reduzindo a fragmentação de memória do KV-cache para quase zero."
                impact = "Padrão ouro global para servir modelos Llama, Qwen, DeepSeek e Mistral."
            elif "sglang" in repo:
                dna = "RadixAttention mantendo árvore de prefixos em cache LRU na memória VRAM."
                impact = "Acelera pipelines de agentes multi-turn e tool-calling em até 5x."
            elif "dspy" in repo:
                dna = "Otimizadores bayesianos compilando assinaturas declarativas tipadas."
                impact = "Substitui prompts frágeis por código compilado e mensurável."
            elif "outlines" in repo:
                dna = "FSM e gramáticas CFG construídas diretamente na máscara de logits do vocabulário."
                impact = "Garante 100% de saída válida JSON/Pydantic sem pós-processamento."
            elif "fprime" in repo:
                dna = "Arquitetura embarcada de troca de mensagens serializadas com sistema GDS em Python."
                impact = "Software de voo marciano operando o helicóptero Ingenuity e CubeSats da NASA."
            elif "rosa" in repo:
                dna = "Agentes de raciocínio espacial acoplados ao ecossistema ROS1/ROS2 com guarda de segurança."
                impact = "Comando em linguagem natural para manipuladores robóticos espaciais."
            elif "SpiceyPy" in repo:
                dna = "Bindings C de alta precisão sobre as rotinas NAIF do Jet Propulsion Laboratory."
                impact = "Navegação precisa de sondas espaciais e do rover Perseverance em Marte."
            else:
                dna = f"Arquitetura de alto desempenho em {', '.join(lang_list[:3]) or 'Python'} com tipagem estrita."
                impact = "Infraestrutura essencial adotada por centros de pesquisa globais."

            return WorldRepoIntel(
                repo=repo,
                category=item["category"],
                role=item["role"],
                stars=data.get("stargazers_count", 0),
                forks=data.get("forks_count", 0),
                description=data.get("description") or "",
                primary_language=data.get("language") or "Python",
                languages=lang_list,
                has_native_acceleration=has_native,
                license=lic_name,
                architectural_dna=dna,
                world_impact=impact
            )
        except Exception as e:
            print(f"❌ Erro ao inspecionar {repo}: {e}")
            return None

async def query_exa(client: httpx.AsyncClient) -> List[dict[str, Any]]:
    if not EXA_API_KEY:
        return []
    try:
        r = await client.post(
            "https://api.exa.ai/search",
            headers={"x-api-key": EXA_API_KEY, "Content-Type": "application/json"},
            json={
                "query": "Highest performance Python libraries in the world compilers JIT Rust C extensions GPU Triton Polars",
                "numResults": 5,
                "type": "neural"
            },
            timeout=15.0
        )
        if r.status_code == 200:
            return r.json().get("results", [])
    except Exception as e:
        print(f"⚠️ Exa search erro: {e}")
    return []

async def query_tavily(client: httpx.AsyncClient) -> List[dict[str, Any]]:
    if not TAVILY_API_KEY:
        return []
    try:
        r = await client.post(
            "https://api.tavily.com/search",
            json={
                "api_key": TAVILY_API_KEY,
                "query": "State of the art Python libraries 2026 Triton JAX Polars SGLang vLLM NASA SPICE",
                "search_depth": "advanced",
                "max_results": 5
            },
            timeout=15.0
        )
        if r.status_code == 200:
            return r.json().get("results", [])
    except Exception as e:
        print(f"⚠️ Tavily search erro: {e}")
    return []

def persist_to_duckdb(intel_list: List[WorldRepoIntel], exa_res: List[dict], tavily_res: List[dict]):
    con = duckdb.connect(str(DB_PATH))
    con.execute("""
    CREATE TABLE IF NOT EXISTS planetary_python_world_tier (
        repo VARCHAR PRIMARY KEY,
        category VARCHAR,
        role VARCHAR,
        stars INTEGER,
        forks INTEGER,
        description VARCHAR,
        primary_language VARCHAR,
        languages VARCHAR,
        has_native_acceleration BOOLEAN,
        license VARCHAR,
        architectural_dna VARCHAR,
        world_impact VARCHAR,
        scraped_at TIMESTAMP
    )
    """)

    con.execute("""
    CREATE TABLE IF NOT EXISTS planetary_world_findings (
        id VARCHAR,
        engine VARCHAR,
        title VARCHAR,
        url VARCHAR,
        snippet VARCHAR,
        created_at TIMESTAMP
    )
    """)

    now = datetime.now(timezone.utc)

    for item in intel_list:
        langs_str = ", ".join(item.languages)
        con.execute("""
        INSERT OR REPLACE INTO planetary_python_world_tier VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        """, (
            item.repo, item.category, item.role, item.stars, item.forks,
            item.description, item.primary_language, langs_str,
            item.has_native_acceleration, item.license, item.architectural_dna,
            item.world_impact, now
        ))

    for ex in exa_res:
        con.execute("""
        INSERT INTO planetary_world_findings VALUES (?, ?, ?, ?, ?, ?)
        """, (
            ex.get("id", str(time.time())), "Exa Neural",
            ex.get("title", "High-Performance Python Intel"),
            ex.get("url", ""),
            (ex.get("snippet") or ex.get("text") or "")[:400],
            now
        ))

    for tv in tavily_res:
        con.execute("""
        INSERT INTO planetary_world_findings VALUES (?, ?, ?, ?, ?, ?)
        """, (
            tv.get("url", str(time.time())), "Tavily AI",
            tv.get("title", "Planetary Python Benchmarks"),
            tv.get("url", ""),
            (tv.get("content") or "")[:400],
            now
        ))

    total = con.execute("SELECT count(*) FROM planetary_python_world_tier").fetchone()[0]
    con.close()
    print(f"✓ DuckDB atualizado com {total} bibliotecas de classe mundial!")

def generate_markdown_dossier(intel_list: List[WorldRepoIntel]):
    by_cat: dict[str, list[WorldRepoIntel]] = {}
    for i in intel_list:
        by_cat.setdefault(i.category, []).append(i)

    md = []
    md.append("# 🌍 DOSSIÊ PLANETÁRIO: AS MELHORES BIBLIOTECAS PYTHON DO MUNDO (2026)")
    md.append("**Engenharia Soberana, Computação Interplanetária, Compiladores & Alta Performance**")
    md.append(f"**Data de Execução:** {datetime.now(timezone.utc).strftime('%d/%m/%Y %H:%M:%S UTC')} | **Workstation:** doido")
    md.append(f"**Hub Central:** `05_meu_hub_privado/ai-engineer-skills-hub` | **Total Rastreado:** {len(intel_list)} Repositórios de Elite\n")

    md.append("## 1. INTRODUÇÃO: O PYTHON QUE DOMINA O PLANETA E O COSMOS")
    md.append("De kernels customizados em GPU (OpenAI Triton) e pipelines de efemérides em Marte (NASA JPL SPICE), ")
    md.append("até servidores de inferência com RadixAttention (SGLang) e DataFrames ultrarrápidos em Rust (Polars), ")
    md.append("Python é a camada de controle soberana de toda a computação avançada do planeta Terra e do espaço.\n")

    for cat, items in by_cat.items():
        md.append(f"## 🏛️ {cat.upper()}")
        md.append("| Repositório | Estrelas | Linguagens / Nativo | DNA Arquitetural & Impacto |")
        md.append("|---|:---:|:---:|---|")
        for it in sorted(items, key=lambda x: x.stars, reverse=True):
            native_badge = "⚡ C/Rust/CUDA" if it.has_native_acceleration else "🐍 Pure Python"
            langs = ", ".join(it.languages[:3]) or it.primary_language
            link = f"[{it.repo}](https://github.com/{it.repo})"
            stars_k = f"{it.stars:,}"
            md.append(f"| {link}<br>_{it.role}_ | ⭐ {stars_k} | `{langs}`<br>{native_badge} | **{it.architectural_dna}**<br>_{it.world_impact}_ |")
        md.append("")

    md.append("## 🏆 SÍNTESE DA SOBERANIA PYTHON (2026)")
    md.append("1. **Fusão Python + C/Rust/CUDA:** As bibliotecas mais rápidas do mundo usam Python como frontend ergonômico e Rust/C++/CUDA como backend de cálculo vetorial.")
    md.append("2. **Compilação sobre Concatenação:** Prompts não são mais strings; são assinaturas compiladas com autômatos finitos de logits (DSPy + Outlines).")
    md.append("3. **RadixAttention & Memória Colunar:** O reuso de KV-cache (SGLang) e formato Arrow Zero-Copy (Polars/DuckDB) eliminam alocações redundantes.")
    md.append("4. **Exploração Espacial Soberana:** A telemetria de Marte (Perseverance/Ingenuity) e telescópios profundos (JWST) dependem diretamente deste ecossistema.")

    DOSSIER_PATH.write_text("\n".join(md), encoding="utf-8")
    print(f"✓ Dossiê Planetário salvo em {DOSSIER_PATH}")

async def main():
    print("=" * 80)
    print("🚀 DISPARANDO RASPAGEM PLANETÁRIA DE ELITE (30 BIBLIOTECAS SUPREMAS)")
    print("=" * 80)

    sem = asyncio.Semaphore(8)
    async with httpx.AsyncClient(follow_redirects=True) as client:
        # 1. Scraping paralelo de Repositórios GitHub
        tasks = [fetch_repo(item, client, sem) for item in WORLD_TIER_REPOS]
        exa_task = query_exa(client)
        tavily_task = query_tavily(client)

        results, exa_res, tavily_res = await asyncio.gather(
            asyncio.gather(*tasks),
            exa_task,
            tavily_task
        )

    valid_intel = [r for r in results if r is not None]
    print(f"\n✓ Extraídos metadados completos de {len(valid_intel)}/{len(WORLD_TIER_REPOS)} bibliotecas!")
    print(f"✓ Exa Neural Insights: {len(exa_res)} | Tavily Search Insights: {len(tavily_res)}")

    # 2. Persistir no DuckDB
    persist_to_duckdb(valid_intel, exa_res, tavily_res)

    # 3. Salvar JSON consolidado
    data_dicts = [asdict(i) for i in valid_intel]
    OUTPUT_JSON.write_text(json.dumps(data_dicts, indent=2, ensure_ascii=False), encoding="utf-8")
    print(f"✓ JSON consolidado salvo em {OUTPUT_JSON}")

    # 4. Gerar Dossiê Markdown
    generate_markdown_dossier(valid_intel)
    print("=" * 80)
    print("🏆 RASPAGEM PLANETÁRIA CONCLUÍDA COM SUCESSO ABSOLUTO!")
    print("=" * 80)

if __name__ == "__main__":
    asyncio.run(main())
