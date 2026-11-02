#!/usr/bin/env bash
# ==============================================================================
# SCRIPT DE CRAVAÇÃO TOTAL DO ECOSSISTEMA GLOBAL PYTHON (TURBO SOTA)
# Hub: 05_meu_hub_privado/ai-engineer-skills-hub
# ==============================================================================
set -euo pipefail

HUB_DIR="/home/doido/05_meu_hub_privado/ai-engineer-skills-hub"
cd "$HUB_DIR"

echo "=== [1/5] Sincronizando UV Workspace Lockfile ==="
uv lock
uv sync

echo "=== [2/5] Cravando dependências de Navegador Headless (Playwright/Crawl4AI) ==="
uv run playwright install chromium

echo "=== [3/5] Teste de Fumaça Holístico (IA, Scraping, DB, Runtimes, Workspace Libs) ==="
uv run python - << 'PYEOF'
import sys
import logging

logging.basicConfig(level=logging.INFO)

modules_to_test = [
    # Global AI / LLM / Vector
    ("google.genai", "Google Gemini SDK SOTA"),
    ("transformers", "Hugging Face Transformers"),
    ("sentence_transformers", "Sentence Transformers"),
    ("torch", "PyTorch Core Engine"),
    ("langgraph", "LangGraph Agentic Framework"),
    ("langchain_core", "LangChain Core"),
    ("llama_index.core", "LlamaIndex RAG Framework"),
    ("qdrant_client", "Qdrant Vector Database Client"),
    ("instructor", "Instructor Pydantic Extraction"),
    
    # Scraping & Automation
    ("crawl4ai", "Crawl4AI LLM Scraper"),
    ("playwright", "Playwright Automation"),
    ("selectolax", "Selectolax Ultra-Fast HTML Parser"),
    ("curl_cffi", "Curl CFFI Stealth Engine"),
    ("trafilatura", "Trafilatura Text Extractor"),
    ("bs4", "BeautifulSoup4"),

    # Data & Performance
    ("polars", "Polars Rust DataFrame Engine"),
    ("duckdb", "DuckDB In-Memory OLAP"),
    ("pyarrow", "Apache PyArrow"),
    ("sqlalchemy", "SQLAlchemy v2 Async"),
    ("asyncpg", "AsyncPG Driver"),
    ("orjson", "Orjson Fast JSON"),

    # Web & API
    ("fastapi", "FastAPI Framework"),
    ("uvicorn", "Uvicorn ASGI Server"),
    ("granian", "Granian Rust ASGI Server (Hyper)"),
    ("httpx", "HTTPX Async Client"),
    ("aiohttp", "AioHTTP Client/Server"),
    ("websockets", "WebSockets Engine"),

    # Hub Workspace Libs
    ("gemini_tank_core", "Hub Lib: gemini-tank-core"),
    ("extreme_stealth_crawl", "Hub Lib: extreme-stealth-crawl"),
    ("ai_repo_scraper", "Hub Lib: ai-repo-scraper"),
    ("auth_sentinel", "Hub Lib: auth-sentinel"),
    ("tri_engine_router", "Hub Lib: tri-engine-router"),
    ("sovereign_voice", "Hub Lib: sovereign-voice"),
    ("sorcerer_core", "Hub Lib: sorcerer-core"),
]

passed = 0
failed = []

for mod, label in modules_to_test:
    try:
        __import__(mod)
        print(f"  [OK] {label:<35} ({mod})")
        passed += 1
    except Exception as e:
        print(f"  [FAIL] {label:<35} ({mod}): {e}")
        failed.append((mod, str(e)))

print("-" * 65)
print(f"TOTAL AUDITADO: {len(modules_to_test)} | APROVADOS: {passed} | FALHAS: {len(failed)}")

if failed:
    sys.exit(1)
print(">>> CERTIFICAÇÃO 100% CRAVADA: NENHUMA FALHA DETECTADA <<<")
PYEOF

echo "=== [4/6] Executando Suíte de Testes & Benchmark FastAPI SOTA World-Tier ==="
uv run pytest "$HUB_DIR/tests/test_fastapi_sota_production.py" -v -s -p anyio

echo "=== [5/6] Garantindo vinculação da Central Master Hub na Área de Trabalho ==="
ln -sf /home/doido/bin/central_master_hub.sh "/home/doido/Área de trabalho/CENTRAL_MASTER_HUB.sh"
ln -sf /home/doido/bin/central_master_hub.sh "/home/doido/Desktop/CENTRAL_MASTER_HUB.sh"

echo "=== [6/6] Concluído com Sucesso! Ecossistema Cravado. ==="
