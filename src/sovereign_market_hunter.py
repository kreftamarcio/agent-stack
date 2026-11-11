#!/usr/bin/env python3
"""
⚡ Sovereign Market Hunter & Cloudflare R2 Offload Station
===========================================================
1. Minera vagas remotas em Dólar (USD) e Euro (EUR) com JSearch RapidAPI.
2. Faz raspagem cirúrgica de contratos/freelas no LinkedIn via Tavily & Search APIs.
3. Sincroniza e faz offload automático para o Cloudflare R2 Storage (Zero Egress, Ultra-Fast CDN).
4. Otimiza o ambiente de desenvolvimento local mantendo artefatos pesados na borda R2.
"""

from __future__ import annotations

import json
import os
import sys
import urllib.request
import urllib.parse
from datetime import datetime, timezone
from pathlib import Path
from typing import Any, Dict, List, Optional

# Adicionar pasta raiz ao sys.path para imports locais
WORKSPACE_ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(WORKSPACE_ROOT))

from src.mcp_jsearch import make_request as jsearch_request
from src.r2_storage import upload_file, list_objects, get_r2_client


class SovereignMarketHunter:
    """Orquestrador de Inteligência de Mercado e Offload R2."""

    def __init__(self):
        # Segurança: chave lida apenas do ambiente (.env, nunca commitado)
        self.tavily_key = os.getenv("TAVILY_API_KEY", "")
        self.output_dir = WORKSPACE_ROOT / "data" / "market_radar"
        self.output_dir.mkdir(parents=True, exist_ok=True)

    def hunt_usd_jobs(self, query: str = "AI Engineer Python Remote", num_pages: int = 1) -> List[Dict[str, Any]]:
        """Busca vagas remotas pagando em USD (US Market)."""
        print(f"🎯 [JSearch] Buscando vagas remotas em USD: '{query}'...")
        params = {
            "query": query,
            "num_pages": num_pages,
            "date_posted": "3days",
            "country": "us"
        }
        try:
            data = jsearch_request("/search-v2", params)
            jobs_data = data.get("data", {})
            jobs = jobs_data.get("jobs", []) if isinstance(jobs_data, dict) else data.get("data", [])
            print(f"   -> Encontradas {len(jobs)} vagas USD.")
            return self._normalize_jsearch_jobs(jobs, currency="USD")
        except Exception as e:
            print(f"   ❌ Erro ao buscar vagas USD: {e}")
            return []

    def hunt_eur_jobs(self, query: str = "Python AI Engineer Remote Europe", num_pages: int = 1) -> List[Dict[str, Any]]:
        """Busca vagas remotas pagando em EUR (European Market - DE/FR/NL/EU)."""
        print(f"💶 [JSearch] Buscando vagas remotas em EUR: '{query}'...")
        params = {
            "query": query,
            "num_pages": num_pages,
            "date_posted": "week",
            "country": "de"
        }
        try:
            data = jsearch_request("/search-v2", params)
            jobs_data = data.get("data", {})
            jobs = jobs_data.get("jobs", []) if isinstance(jobs_data, dict) else data.get("data", [])
            print(f"   -> Encontradas {len(jobs)} vagas EUR.")
            return self._normalize_jsearch_jobs(jobs, currency="EUR")
        except Exception as e:
            print(f"   ❌ Erro ao buscar vagas EUR: {e}")
            return []

    def _normalize_jsearch_jobs(self, jobs: List[Dict[str, Any]], currency: str) -> List[Dict[str, Any]]:
        normalized = []
        for j in jobs:
            salary = j.get("job_salary_string")
            if not salary and j.get("job_min_salary"):
                salary = f"{j.get('job_min_salary')} - {j.get('job_max_salary')} ({currency})"
            elif not salary:
                salary = "Confidencial / Negociável"

            normalized.append({
                "source": "JSearch",
                "title": j.get("job_title", "N/A"),
                "company": j.get("employer_name", "N/A"),
                "location": f"{j.get('job_city') or 'Remote'}, {j.get('job_country') or 'Global'}",
                "is_remote": j.get("job_is_remote", True),
                "salary": salary,
                "currency": currency,
                "employment_type": ", ".join(j.get("job_employment_types") or ["CONTRACT/FULLTIME"]),
                "posted_at": j.get("job_posted_at", "Recente"),
                "apply_link": j.get("job_apply_link", ""),
                "description_snippet": (j.get("job_description") or "").replace("\n", " ").strip()[:280]
            })
        return normalized

    def scrape_linkedin_freelance(self, query: str = "AI Engineer freelance contract remote") -> List[Dict[str, Any]]:
        """Raspa publicações e vagas ativas de contrato/freela no LinkedIn."""
        print(f"👔 [Tavily LinkedIn Radar] Raspando freelas/contratos no LinkedIn...")
        search_query = f'site:linkedin.com/jobs ("freelance" OR "contract" OR "consultant") ({query}) ("USD" OR "EUR" OR "hourly" OR "remote")'
        
        req = urllib.request.Request(
            "https://api.tavily.com/search",
            data=json.dumps({
                "api_key": self.tavily_key,
                "query": search_query,
                "search_depth": "advanced",
                "max_results": 10
            }).encode("utf-8"),
            headers={"Content-Type": "application/json"}
        )

        try:
            with urllib.request.urlopen(req, timeout=25) as resp:
                data = json.loads(resp.read().decode("utf-8"))
                results = data.get("results", [])
                print(f"   -> Encontrados {len(results)} contratos/freelas no LinkedIn.")
                
                freelance_items = []
                for r in results:
                    freelance_items.append({
                        "source": "LinkedIn (Tavily Radar)",
                        "title": r.get("title", "N/A"),
                        "company": "LinkedIn Job / Post",
                        "location": "Global Remote",
                        "is_remote": True,
                        "salary": "USD/EUR Contract / Hourly",
                        "currency": "USD/EUR",
                        "employment_type": "FREELANCE / CONTRACT",
                        "posted_at": "Ativo",
                        "apply_link": r.get("url", ""),
                        "description_snippet": r.get("content", "").replace("\n", " ").strip()[:280]
                    })
                return freelance_items
        except Exception as e:
            print(f"   ❌ Erro na raspagem LinkedIn: {e}")
            return []

    def generate_report_markdown(
        self,
        usd_jobs: List[Dict[str, Any]],
        eur_jobs: List[Dict[str, Any]],
        linkedin_freelas: List[Dict[str, Any]]
    ) -> str:
        """Gera o dossiê executivo de oportunidades em formato Markdown PhD."""
        now_str = datetime.now(timezone.utc).strftime("%Y-%m-%d %H:%M:%S UTC")
        
        lines = [
            "# 🌐 DOSSIÊ SOBERANO: OPORTUNIDADES EM DÓLAR & EURO (AI & PYTHON)",
            f"**Gerado em:** `{now_str}`  ",
            f"**Total de Oportunidades Mapeadas:** {len(usd_jobs) + len(eur_jobs) + len(linkedin_freelas)}  ",
            "",
            "---",
            "## 💵 1. Vagas Remotas em Dólar (USD Market)",
            ""
        ]

        if not usd_jobs:
            lines.append("_Nenhuma vaga retornada para este filtro._\n")
        else:
            for idx, j in enumerate(usd_jobs, 1):
                lines.extend([
                    f"### {idx}. {j['title']} @ **{j['company']}**",
                    f"- **Salário/Rate:** `{j['salary']}`",
                    f"- **Localidade/Regime:** {j['location']} | Contrato: `{j['employment_type']}`",
                    f"- **Candidatura Direta:** [{j['company']} Job Application]({j['apply_link']})",
                    f"- **Resumo dos Requisitos:** {j['description_snippet']}...",
                    ""
                ])

        lines.extend([
            "---",
            "## 💶 2. Vagas Remotas em Euro (EUR Market)",
            ""
        ])

        if not eur_jobs:
            lines.append("_Nenhuma vaga retornada para este filtro._\n")
        else:
            for idx, j in enumerate(eur_jobs, 1):
                lines.extend([
                    f"### {idx}. {j['title']} @ **{j['company']}**",
                    f"- **Salário/Rate:** `{j['salary']}`",
                    f"- **Localidade/Regime:** {j['location']} | Contrato: `{j['employment_type']}`",
                    f"- **Candidatura Direta:** [{j['company']} Job Application]({j['apply_link']})",
                    f"- **Resumo dos Requisitos:** {j['description_snippet']}...",
                    ""
                ])

        lines.extend([
            "---",
            "## 💼 3. Contratos & Freelance no LinkedIn (USD/EUR)",
            ""
        ])

        if not linkedin_freelas:
            lines.append("_Nenhum contrato retornado para este filtro._\n")
        else:
            for idx, j in enumerate(linkedin_freelas, 1):
                lines.extend([
                    f"### {idx}. {j['title']}",
                    f"- **Tipo:** `{j['employment_type']}` | Moeda: `{j['currency']}`",
                    f"- **Link Direto LinkedIn:** [Acessar Vaga/Post]({j['apply_link']})",
                    f"- **Snippet:** {j['description_snippet']}...",
                    ""
                ])

        lines.extend([
            "---",
            "## 🚀 Recomendações Estratégicas de Aplicação",
            "1. **Carta de Apresentação / Pitch**: Mencione arquiteturas de RAG avaliado, orquestração MCP, e testes determinísticos em sandbox.",
            "2. **Código ao Vivo**: Envie o repositório do seu Hub Privado demonstrando controle de custos de inferência (Context Caching) e DuckDB/Polars para alta performance.",
            "3. **Taxa Horária Alvo**: Para freelas/contrato nos EUA: **$60 - $120/hr**; Europa: **€50 - €95/hr**."
        ])

        return "\n".join(lines)

    def run_pipeline(self) -> Dict[str, Any]:
        """Executa a coleta completa, gera relatórios e sobe para o Cloudflare R2."""
        print("=" * 60)
        print("⚡ SOVEREIGN MARKET HUNTER — INICIANDO VARREDURA GLOBAL")
        print("=" * 60)

        usd_jobs = self.hunt_usd_jobs("Senior AI Engineer Python Remote", num_pages=1)
        eur_jobs = self.hunt_eur_jobs("Python AI Engineer Remote Europe", num_pages=1)
        linkedin_freelas = self.scrape_linkedin_freelance("AI Engineer freelance contract remote")

        report_md = self.generate_report_markdown(usd_jobs, eur_jobs, linkedin_freelas)
        
        # Salvar localmente
        today_slug = datetime.now(timezone.utc).strftime("%Y%m%d_%H%M%S")
        report_path = self.output_dir / f"market_report_{today_slug}.md"
        report_path.write_text(report_md, encoding="utf-8")
        print(f"💾 Relatório salvo localmente em: {report_path}")

        # Salvar JSON estruturado com todos os dados
        all_data = {
            "timestamp": datetime.now(timezone.utc).isoformat(),
            "usd_jobs": usd_jobs,
            "eur_jobs": eur_jobs,
            "linkedin_freelance": linkedin_freelas
        }
        json_path = self.output_dir / f"market_data_{today_slug}.json"
        json_path.write_text(json.dumps(all_data, indent=2, ensure_ascii=False), encoding="utf-8")
        print(f"💾 Dados brutos salvos em: {json_path}")

        # Upload / Offload para Cloudflare R2
        r2_key_md = f"market_radar/market_report_{today_slug}.md"
        r2_key_json = f"market_radar/market_data_{today_slug}.json"
        
        print("\n☁️ [Cloudflare R2] Fazendo offload dos artefatos para a nuvem...")
        try:
            up_md = upload_file(str(report_path), r2_key=r2_key_md)
            up_json = upload_file(str(json_path), r2_key=r2_key_json)
            print(f"✅ R2 Upload Sucesso: {r2_key_md} ({up_md.get('size_mb', 0)} MB)")
            print(f"✅ R2 Upload Sucesso: {r2_key_json} ({up_json.get('size_mb', 0)} MB)")
        except Exception as e:
            print(f"⚠️ Alerta no upload R2: {e}")

        print("=" * 60)
        print("✨ PIPELINE CONCLUÍDO COM SUCESSO!")
        print("=" * 60)

        return {
            "report_path": str(report_path),
            "json_path": str(json_path),
            "total_usd": len(usd_jobs),
            "total_eur": len(eur_jobs),
            "total_linkedin": len(linkedin_freelas),
            "report_content": report_md
        }


if __name__ == "__main__":
    hunter = SovereignMarketHunter()
    hunter.run_pipeline()
