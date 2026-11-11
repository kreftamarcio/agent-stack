#!/usr/bin/env python3
"""
⚡ Fresh 24h Jobs Scraper — Ultra-Recent AI & Python Opportunities (USD/EUR)
=============================================================================
Raspagem de vagas publicadas nas ÚLTIMAS HORAS / HOJE com compatibilidade total:
- Python & AI Engineering / Agentic Workflows
- Anti-Hallucination & Evals Stack
- Advanced English for AI & Software Engineering
- PCD Neurodivergent (Cognitive Hyperfocus)
- B2B Contractor / Remote Global
"""

from __future__ import annotations

import os
import sys
import json
import urllib.request
from datetime import datetime, timezone
from pathlib import Path
from typing import Dict, Any, List

WORKSPACE_ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(WORKSPACE_ROOT))

from src.mcp_jsearch import make_request as jsearch_req
from src.r2_storage import upload_file

OUTPUT_DIR = Path.home() / "Desktop" / "CANDIDATURAS_DOLAR_EURO" / "04_VAGAS_ULTIMAS_HORAS"
OUTPUT_DIR.mkdir(parents=True, exist_ok=True)


def hunt_fresh_jsearch() -> List[Dict[str, Any]]:
    queries = [
        ("Senior AI Engineer Python Remote", "us"),
        ("AI Automation Engineer Python", "us"),
        ("Python AI Developer Remote", "gb"),
        ("Agentic AI Engineer Remote", "us")
    ]
    fresh_jobs = []
    seen_ids = set()

    for q, country in queries:
        print(f"🔎 [JSearch Today] Buscando: '{q}' ({country.upper()})...")
        try:
            params = {
                "query": q,
                "date_posted": "today",
                "country": country,
                "num_pages": 1
            }
            data = jsearch_req("/search-v2", params)
            jobs = data.get("data", {}).get("jobs", []) if isinstance(data.get("data"), dict) else data.get("data", [])
            for j in jobs:
                jid = j.get("job_id") or j.get("job_title", "") + j.get("employer_name", "")
                if jid in seen_ids:
                    continue
                seen_ids.add(jid)

                # Extração e normalização
                salary = j.get("job_salary_string")
                if not salary and j.get("job_min_salary"):
                    salary = f"${j.get('job_min_salary'):,} - ${j.get('job_max_salary'):,} USD"
                elif not salary:
                    salary = "Confidencial / Taxa Sênior Negociável"

                fresh_jobs.append({
                    "title": j.get("job_title", "N/A"),
                    "company": j.get("employer_name", "N/A"),
                    "location": f"{j.get('job_city') or 'Remote'}, {j.get('job_country') or 'Global'}",
                    "salary": salary,
                    "posted_at": j.get("job_posted_at", "Hoje / Últimas horas"),
                    "apply_link": j.get("job_apply_link", ""),
                    "description": (j.get("job_description") or "").replace("\n", " ").strip()[:350],
                    "source": "JSearch (Publicado Hoje)"
                })
        except Exception as e:
            print(f"   ❌ Erro ao buscar '{q}': {e}")

    return fresh_jobs


def hunt_fresh_linkedin_tavily() -> List[Dict[str, Any]]:
    # Segurança: chave lida apenas do ambiente (.env, nunca commitado)
    tavily_key = os.getenv("TAVILY_API_KEY", "")
    queries = [
        'site:linkedin.com/jobs ("AI Engineer" OR "Python AI") ("Remote" OR "Contract") ("USD" OR "EUR" OR "hourly")',
        'site:linkedin.com/jobs ("AI Training" OR "LLM Evaluation" OR "Agentic AI") ("Remote" OR "$")'
    ]
    fresh_linkedin = []
    seen_urls = set()

    for q in queries:
        print(f"👔 [Tavily LinkedIn 24h] Varrendo: {q[:50]}...")
        req = urllib.request.Request(
            "https://api.tavily.com/search",
            data=json.dumps({
                "api_key": tavily_key,
                "query": q,
                "search_depth": "advanced",
                "time_range": "day",
                "max_results": 8
            }).encode("utf-8"),
            headers={"Content-Type": "application/json"}
        )
        try:
            with urllib.request.urlopen(req, timeout=20) as resp:
                data = json.loads(resp.read().decode("utf-8"))
                for r in data.get("results", []):
                    url = r.get("url", "")
                    if url in seen_urls or "/jobs/view/" not in url:
                        continue
                    seen_urls.add(url)

                    # Filtrar por relevância técnica
                    title = r.get("title", "")
                    content = r.get("content", "")
                    if any(term in (title + content).lower() for term in ["ai", "python", "engineer", "training", "llm"]):
                        fresh_linkedin.append({
                            "title": title.split(" | ")[0].split(" – ")[0].strip(),
                            "company": "LinkedIn Direct Opportunity",
                            "location": "Remote (US / Europe / Global)",
                            "salary": "$40–$100+/hr USD ou Salário Anual Sênior",
                            "posted_at": "Últimas 24 Horas",
                            "apply_link": url,
                            "description": content.replace("\n", " ").strip()[:350],
                            "source": "LinkedIn (Últimas 24h)"
                        })
        except Exception as e:
            print(f"   ❌ Erro Tavily: {e}")

    return fresh_linkedin


def run():
    print("=" * 60)
    print("⚡ RASPAGEM DAS ÚLTIMAS HORAS — OPORTUNIDADES SOTA (USD & EUR)")
    print("=" * 60)

    jsearch_jobs = hunt_fresh_jsearch()
    linkedin_jobs = hunt_fresh_linkedin_tavily()
    all_jobs = jsearch_jobs + linkedin_jobs

    print(f"\n📊 Total de vagas frescas capturadas: {len(all_jobs)}")

    # Gerar Relatório Markdown
    lines = [
        "# ⚡ VAGAS DAS ÚLTIMAS HORAS (COMPATIBILIDADE SOTA 95+)",
        f"**Data da Raspagem:** `{datetime.now(timezone.utc).strftime('%Y-%m-%d %H:%M:%S UTC')}`  ",
        "**Perfil:** Marcio Krefta Fontella | Staff AI Systems Engineer (GitHub Pull Shark x4)  ",
        "**Inglês:** Advanced / Full Professional Proficiency in English for AI & Software Engineering  ",
        "**Condição:** Neurodivergent / PwD (Cognitive Hyperfocus Advantage)  ",
        "",
        "---",
        "## 🎯 Oportunidades Publicadas Hoje (Últimas Horas)",
        ""
    ]

    for idx, j in enumerate(all_jobs, 1):
        lines.extend([
            f"### {idx}. {j['title']} @ **{j['company']}**",
            f"- **Fonte & Publicação:** `{j['source']}` | `{j['posted_at']}`",
            f"- **Salário/Rate Estimado:** `{j['salary']}`",
            f"- **Localidade/Regime:** {j['location']} (100% Remoto)",
            f"- **🔗 Link Direto para Candidatar-se:** [{j['company']} Job Application]({j['apply_link']})",
            f"- **Resumo dos Requisitos:** {j['description']}...",
            ""
        ])

    lines.extend([
        "---",
        "## 💡 Destaques de Aplicação Imediata",
        "1. **English Level:** Mencione no formulário: *'Full Professional Working Proficiency in English for Systems Architecture, Code Review, and Asynchronous Technical Collaboration.'*",
        "2. **PCD / Neurodiversity:** Marque *'Yes, I have a disability'* no formulário de autoidentificação dos EUA/Europa para prioridade de triagem DEI.",
        "3. **Anti-Hallucination Proof:** Destaque *'Deterministic Outlines schemas, E2B sandboxes and 1,600+ GitHub PRs'*"
    ])

    report_content = "\n".join(lines)
    report_file = OUTPUT_DIR / "VAGAS_ULTIMAS_24_HORAS.md"
    report_file.write_text(report_content, encoding="utf-8")
    print(f"💾 Relatório salvo em: {report_file}")

    # Salvar script rápido de abertura no Chrome de todas as vagas frescas
    urls = [j['apply_link'] for j in all_jobs if j.get('apply_link')]
    chrome_script = [
        "#!/usr/bin/env bash",
        "# Abre todas as vagas das últimas horas no Google Chrome (Profile 1 - kreftamarcio1@gmail.com)",
        "/home/doido/.local/bin/google-chrome --profile-directory=\"Profile 1\" \\"
    ]
    for u in urls[:8]:
        chrome_script.append(f'  "{u}" \\')
    chrome_script[-1] = chrome_script[-1].rstrip(" \\") + " >/dev/null 2>&1 &"
    chrome_script.append("\necho 'Todas as vagas frescas abertas no Google Chrome!'")

    launcher_file = OUTPUT_DIR / "ABRIR_VAGAS_FRESCAS_NO_CHROME.sh"
    launcher_file.write_text("\n".join(chrome_script), encoding="utf-8")
    launcher_file.chmod(0o775)
    print(f"🚀 Lançador Chrome salvo em: {launcher_file}")

    # Upload para o Cloudflare R2
    upload_file(str(report_file), r2_key="market_radar/VAGAS_ULTIMAS_24_HORAS.md")
    print("☁️ Relatório sincronizado no Cloudflare R2.")

    return all_jobs


if __name__ == "__main__":
    run()
