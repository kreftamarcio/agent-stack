#!/usr/bin/env python3
"""
🌍 Sovereign Global Job Scraper — Vagas Fora do Brasil (Foco: Mais Fáceis & Imediatas Hoje)
Minera oportunidades remotas mundiais via APIs públicas (Remotive, Jobicy, RemoteOK, Arbeitnow)
e cruza com plataformas de contratação imediata (Outlier, Alignerr, DataAnnotation, Turing).
Calcula Match ATS e Índice de Facilidade de Contratação (Ease Score).
"""

from __future__ import annotations

import json
import re
import sys
import time
import urllib.request
import urllib.parse
from datetime import datetime
from pathlib import Path
from typing import Dict, Any, List, Optional, Set

# Ensure project root is in sys.path
PROJECT_ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(PROJECT_ROOT))

from ats_sovereign_saas.engine.ats_scorer import BigTechATSScorer

USER_AGENT = "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/128.0.0.0 Safari/537.36"

# Perfil base de Márcio para matching
MARCIO_PROFILE = """
MARCIO KREFTA FONTELLA - Desenvolvedor Python Especialista | Estudante de ADS (Centro Universitário ETEP).
Competências: Python, SQL, Automação, Web Scraping, DuckDB, Polars, PySpark, Apache Airflow, Docker, Git, GitFlow,
Intercom Fin, AI Prompt Engineering, Pydantic, Fast API, Linux, DataOps, CI/CD GitHub Actions.
Perfil Neurodivergente / PcD (CIDs F31.2 + F90.0, CID-11 6C46), alta capacidade analítica, foco intenso e autonomia assíncrona.
Contrato: Independent Contractor (PJ / B2B Internacional), sem necessidade de visto, faturamento via Invoice em USD/EUR.
"""

# Termos que qualificam a vaga para o perfil de desenvolvimento / dados / IA
VALID_TECH_KEYWORDS = {
    "python", "data", "software", "developer", "backend", "fullstack", "ai", "llm",
    "automation", "scraper", "crawler", "sql", "analyst", "tutor", "coder", "trainer",
    "support engineer", "technical support", "qa", "machine learning", "cloud"
}

# Termos excluídos (não técnicos / fora de escopo)
EXCLUDED_KEYWORDS = {
    "office assistant", "executive assistant", "sales representative", "receptionist",
    "marketing manager", "recruiter", "account manager", "copywriter"
}


def fetch_json(url: str, timeout: int = 12) -> Optional[Any]:
    try:
        req = urllib.request.Request(url, headers={"User-Agent": USER_AGENT, "Accept": "application/json"})
        with urllib.request.urlopen(req, timeout=timeout) as resp:
            if resp.status == 200:
                return json.loads(resp.read().decode("utf-8", errors="ignore"))
    except Exception as e:
        print(f"⚠️ Aviso ao consultar {url}: {e}", file=sys.stderr)
    return None


class GlobalJobScraper:
    def __init__(self):
        self.scorer = BigTechATSScorer()
        self.jobs: List[Dict[str, Any]] = []

    def get_instant_onboarding_platforms(self) -> List[Dict[str, Any]]:
        """
        Plataformas de contratação e início IMEDIATO (Zero burocracia de RH, onboarding via teste técnico).
        Estas são as vagas MAIS FÁCEIS de conseguir hoje/esta semana pagando em Dólar.
        """
        return [
            {
                "id": "instant-outlier-python",
                "source": "Outlier.ai (Scale AI)",
                "title": "Python AI Specialist & Code Evaluator (Remote Worldwide)",
                "company": "Outlier.ai / Scale AI",
                "location": "Worldwide (100% Remoto - Aceita Brasil)",
                "job_type": "Freelance / Contrato Flexível",
                "salary": "$25 - $45 USD / hora (Semanal via PayPal / AirTM)",
                "url": "https://outlier.ai/expert",
                "description": (
                    "Treinamento e validação de código de Modelos de Linguagem de ponta (LLMs). "
                    "Avaliação de scripts Python, detecção de erros lógicos, otimização de algoritmos e "
                    "escrita de prompts estruturados. Início imediato após aprovação em teste prático online de Python."
                ),
                "ease_score": 99,
                "ease_reason": "🔥 ENTRADA HOJE: Sem entrevista com RH; contratação 100% automatizada via teste de código online.",
                "tags": ["Python", "AI", "LLM", "Code Review", "Weekly USD", "Immediate"],
                "badge": "⚡ INÍCIO IMEDIATO (TESTE ONLINE)"
            },
            {
                "id": "instant-alignerr-code",
                "source": "Alignerr (Labelbox)",
                "title": "Software Expert & Python Model Reviewer",
                "company": "Alignerr / Labelbox",
                "location": "Global Remote (Aceita Brasil B2B)",
                "job_type": "Contractor B2B / Hourly",
                "salary": "$35 - $60 USD / hora (Direto via Deel / Stripe)",
                "url": "https://www.alignerr.com/",
                "description": (
                    "Revisão técnica de soluções geradas por IA, debugging de código Python e criação de "
                    "cenários de teste para modelos de inteligência artificial de Big Techs. "
                    "Onboarding rápido via avaliação técnica no HackerRank."
                ),
                "ease_score": 97,
                "ease_reason": "🔥 ALTO PAGAMENTO: Onboarding via HackerRank; sem barreiras de diploma formal rígido.",
                "tags": ["Python", "Debugging", "Testing", "HackerRank", "USD Hourly"],
                "badge": "⚡ ALTO VALOR ($35-$60/H)"
            },
            {
                "id": "instant-dataannotation-tech",
                "source": "DataAnnotation.tech",
                "title": "Coding Projects Specialist (Python & Data Analysis)",
                "company": "DataAnnotation.tech",
                "location": "Remote Worldwide",
                "job_type": "Freelance Contínuo",
                "salary": "$40+ USD / hora (Sem limite fixo de horas)",
                "url": "https://www.dataannotation.tech/",
                "description": (
                    "Trabalhe resolvendo desafios práticos de código em Python, análise de dados e instrução de modelos de IA. "
                    "Horário 100% flexível, trabalhe quando quiser, escolha suas tarefas no painel."
                ),
                "ease_score": 95,
                "ease_reason": "🔥 FLEXIBILIDADE TOTAL: Teste inicial avalia código direto; trabalhe no seu horário livre.",
                "tags": ["Python", "Data Analysis", "Prompting", "Flexible", "USD"],
                "badge": "⚡ HORÁRIO LIVRE"
            },
            {
                "id": "instant-mindrift-tutor",
                "source": "Mindrift (Toloka AI)",
                "title": "AI Tutor / Python Writer & Analyst",
                "company": "Mindrift / Toloka",
                "location": "Global Remote",
                "job_type": "Contractor / Freelance",
                "salary": "$20 - $35 USD / hora",
                "url": "https://mindrift.ai/",
                "description": (
                    "Criação e validação de raciocínio de código para IAs generativas. "
                    "Excelente para desenvolvedores com raciocínio lógico e domínio de Python.",
                ),
                "ease_score": 93,
                "ease_reason": "🔥 ENTRADA RÁPIDA: Foco em lógica e escrita técnica, teste simplificado.",
                "tags": ["Python", "AI Tutor", "Logic", "Remote Global"],
                "badge": "⚡ PROCESSO RÁPIDO"
            },
            {
                "id": "instant-turing-fasttrack",
                "source": "Turing.com",
                "title": "Remote Python Specialist (Fast-Track Vetting)",
                "company": "Turing",
                "location": "Americas / Worldwide Remote",
                "job_type": "Full-Time / Long-Term Contractor B2B",
                "salary": "$3,000 - $6,000 USD / mês",
                "url": "https://www.turing.com/jobs/python-developers",
                "description": (
                    "Vagas de longo prazo para clientes americanos. Vetting 100% automatizado por IA: "
                    "faça os testes de Python e algoritmos uma única vez e seu perfil é ofertado para dezenas de empresas dos EUA.",
                ),
                "ease_score": 88,
                "ease_reason": "🔥 TESTE ÚNICO: Faz a prova uma vez e é distribuído para múltiplos clientes dos EUA.",
                "tags": ["Python", "Fast-Track", "US Companies", "Contractor B2B"],
                "badge": "⚡ CONTRATO LONGO PRAZO"
            },
            {
                "id": "instant-oneforma-ai",
                "source": "OneForma (Centific)",
                "title": "AI Quality & Language Model Evaluator",
                "company": "OneForma / Centific",
                "location": "Worldwide Remote",
                "job_type": "Freelance / Part-Time",
                "salary": "$18 - $30 USD / hora",
                "url": "https://www.oneforma.com/",
                "description": (
                    "Projetos contínuos de auditoria de qualidade de IA, avaliação de respostas e anotação técnica. "
                    "Entrada simplificada com certificações internas gratuitas dentro da plataforma."
                ),
                "ease_score": 91,
                "ease_reason": "🔥 SEM BARREIRAS: Certificações internas gratuitas abrem acesso imediato a projetos.",
                "tags": ["AI Quality", "Evaluation", "Freelance", "USD"],
                "badge": "⚡ ENTRADA FÁCIL"
            }
        ]

    def is_technical_match(self, title: str, text: str) -> bool:
        t_low = title.lower()
        if any(exc in t_low for exc in EXCLUDED_KEYWORDS):
            return False
        combined = f"{title} {text}".lower()
        return any(k in combined for k in VALID_TECH_KEYWORDS)

    def scrape_remotive(self) -> List[Dict[str, Any]]:
        """Minera vagas no Remotive (Software Dev + Data)."""
        scraped = []
        categories = ["software-dev", "data"]
        for cat in categories:
            url = f"https://remotive.com/api/remote-jobs?category={cat}&limit=40"
            data = fetch_json(url)
            if not data or "jobs" not in data:
                continue

            for j in data["jobs"]:
                title = j.get("title", "")
                loc = j.get("candidate_required_location", "")
                desc = j.get("description", "")
                
                # Filtra apenas vagas que aceitam Brasil / Worldwide / Anywhere / Americas
                is_global = any(w in loc.lower() for w in ["worldwide", "anywhere", "americas", "latam", "latin america", "brazil", "remote"])
                if not is_global and loc.strip() and not any(k in loc.lower() for k in ["any", "all"]):
                    continue

                if not self.is_technical_match(title, desc):
                    continue

                text_blob = f"{title} {desc} {' '.join(str(t) for t in j.get('tags', []))}".lower()

                # Cálculo de facilidade
                ease_score = 76
                if "junior" in text_blob or "entry" in text_blob or "associate" in text_blob:
                    ease_score += 14
                if "contract" in j.get("job_type", "").lower() or "freelance" in j.get("job_type", "").lower():
                    ease_score += 8
                if "worldwide" in loc.lower() or "anywhere" in loc.lower():
                    ease_score += 6

                clean_desc = re.sub(r'<[^>]+>', ' ', desc)[:320] + "..."

                scraped.append({
                    "id": f"remotive-{j.get('id')}",
                    "source": "Remotive API",
                    "title": title,
                    "company": j.get("company_name", "Empresa Global"),
                    "location": loc or "Worldwide / 100% Remoto",
                    "job_type": j.get("job_type", "Full-Time / Contractor"),
                    "salary": j.get("salary") or "Negociável em USD",
                    "url": j.get("url"),
                    "description": clean_desc,
                    "ease_score": min(ease_score, 92),
                    "ease_reason": f"Vaga remota aberta globalmente ({loc}). Aceita contratação direta B2B.",
                    "tags": [str(t) for t in j.get("tags", [])][:6],
                    "badge": "🌐 REMOTO MUNDIAL"
                })
        return scraped

    def scrape_jobicy(self) -> List[Dict[str, Any]]:
        """Minera vagas no Jobicy com filtro geográfico flexível."""
        scraped = []
        url = "https://jobicy.com/api/v2/remote-jobs?count=50"
        data = fetch_json(url)
        if not data or "jobs" not in data:
            return scraped

        for j in data["jobs"]:
            title = j.get("jobTitle", "")
            geo = j.get("jobGeo", "")
            desc = j.get("jobExcerpt", "") or j.get("jobDescription", "")
            
            # Filtro global
            is_global = any(w in geo.lower() for w in ["anywhere", "worldwide", "latin america", "latam", "americas", "global"])
            if not is_global and geo.strip() and "usa" in geo.lower():
                continue

            if not self.is_technical_match(title, desc):
                continue

            text_blob = f"{title} {desc}".lower()
            ease_score = 75
            if "junior" in text_blob or "entry" in text_blob:
                ease_score += 15
            if "contract" in str(j.get("jobType", "")).lower():
                ease_score += 8

            scraped.append({
                "id": f"jobicy-{j.get('id')}",
                "source": "Jobicy API",
                "title": title,
                "company": j.get("companyName", "Empresa Global"),
                "location": geo or "Anywhere (Global)",
                "job_type": ", ".join(j.get("jobType", [])) if isinstance(j.get("jobType"), list) else "Remoto",
                "salary": f"{j.get('salaryMin', '')} - {j.get('salaryMax', '')} {j.get('salaryCurrency', 'USD')}".strip(" -") or "A combinar em USD",
                "url": j.get("url"),
                "description": re.sub(r'<[^>]+>', ' ', desc)[:320] + "...",
                "ease_score": min(ease_score, 90),
                "ease_reason": f"Vaga sem restrição de visto local ({geo}).",
                "tags": [str(j.get("jobIndustry", "Dev"))] + (["Python"] if "python" in text_blob else []),
                "badge": "🌐 JOBICY GLOBAL"
            })
        return scraped

    def scrape_remoteok(self) -> List[Dict[str, Any]]:
        """Minera vagas no RemoteOK com tags de Python e Dados."""
        scraped = []
        url = "https://remoteok.com/api"
        data = fetch_json(url)
        if not data or not isinstance(data, list):
            return scraped

        items = data[1:] if len(data) > 1 else data
        for j in items[:50]:
            if not isinstance(j, dict):
                continue
            title = j.get("position", "")
            loc = j.get("location", "")
            tags = j.get("tags", [])
            desc = j.get("description", "")

            if "us only" in loc.lower() or "united states only" in loc.lower():
                continue

            if not self.is_technical_match(title, f"{' '.join(str(t) for t in tags)} {desc}"):
                continue

            text_blob = f"{title} {' '.join(str(t) for t in tags)} {desc}".lower()
            ease_score = 75
            if "junior" in text_blob or "entry" in text_blob or "tutor" in text_blob:
                ease_score += 15
            if "contract" in text_blob or "freelance" in text_blob:
                ease_score += 8

            scraped.append({
                "id": f"remoteok-{j.get('id')}",
                "source": "RemoteOK API",
                "title": title,
                "company": j.get("company", "Global Startup"),
                "location": loc or "Worldwide (Remote)",
                "job_type": "Remote B2B / Full-Time",
                "salary": f"${j.get('salary_min', '')} - ${j.get('salary_max', '')} USD/ano" if j.get('salary_min') else "A combinar em USD",
                "url": j.get("apply_url") or j.get("url"),
                "description": re.sub(r'<[^>]+>', ' ', desc)[:320] + "...",
                "ease_score": min(ease_score, 91),
                "ease_reason": "Remoto global com contratação direta via B2B Invoice.",
                "tags": [str(t) for t in tags][:5],
                "badge": "🌐 REMOTEOK GLOBAL"
            })
        return scraped

    def get_linkedin_quick_searches(self) -> List[Dict[str, Any]]:
        """
        Gera os links de busca em tempo real no LinkedIn com o hack de contagem de horas (f_TPR).
        Permite ao usuário ser o 1º a 3º candidato a aplicar em vagas recém-postadas mundiais.
        """
        return [
            {
                "id": "li-2h-python-worldwide",
                "source": "LinkedIn Hack (2 Horas)",
                "title": "🔍 Vagas Python Remote Postadas nas Últimas 2 Horas (Menos de 5 Candidatos)",
                "company": "LinkedIn Global Search",
                "location": "Mundial / Remoto (f_WT=2)",
                "job_type": "Easy Apply (Candidatura Simplificada)",
                "salary": "Em Dólar / Euro (Mercado Internacional)",
                "url": "https://www.linkedin.com/jobs/search/?keywords=Python%20Remote&f_TPR=r7200&f_WT=2&f_AL=true&sortBy=DD",
                "description": (
                    "Hack de busca do LinkedIn: vagas postadas nos últimos 120 minutos (f_TPR=r7200). "
                    "Quase zero concorrência, o recrutador recebe a notificação no exato momento da aplicação."
                ),
                "ease_score": 96,
                "ease_reason": "🔥 CONCORRÊNCIA ZERO: Vagas abertas há menos de 120 minutos com Easy Apply ativado.",
                "tags": ["LinkedIn Hack", "Últimas 2h", "Easy Apply", "Python", "Remote"],
                "badge": "⏱️ HACK 2 HORAS (0 CONCORRÊNCIA)"
            },
            {
                "id": "li-24h-ai-data-worldwide",
                "source": "LinkedIn Hack (24 Horas)",
                "title": "🔍 Vagas AI Specialist / Data Analyst Remoto Global (Últimas 24h)",
                "company": "LinkedIn Global Search",
                "location": "Worldwide / Global Remote",
                "job_type": "Tempo Integral / Contractor B2B",
                "salary": "USD / EUR",
                "url": "https://www.linkedin.com/jobs/search/?keywords=%22Python%22%20AND%20%28%22AI%22%20OR%20%22Data%22%20OR%20%22Automation%22%29&f_TPR=r86400&f_WT=2&f_AL=true&sortBy=DD",
                "description": (
                    "Filtro exato das últimas 24 horas (f_TPR=r86400) com ordenação por data (sortBy=DD). "
                    "Excelente match para o ecossistema de dados, Python e automações."
                ),
                "ease_score": 94,
                "ease_reason": "🔥 PRIMEIROS CANDIDATOS: Postadas hoje com Candidatura Simplificada em 1 clique.",
                "tags": ["LinkedIn 24h", "AI", "Data", "Python", "Easy Apply"],
                "badge": "⏱️ HACK 24 HORAS"
            }
        ]

    def run_all(self) -> List[Dict[str, Any]]:
        """Executa todos os scrapers, remove duplicatas e consolida resultados ordenados."""
        print("🔍 [Scraper] Coletando plataformas de contratação e início imediato...")
        raw_jobs = self.get_instant_onboarding_platforms()
        raw_jobs.extend(self.get_linkedin_quick_searches())

        print("🔍 [Scraper] Minerando Remotive API (Software Dev & Data)...")
        raw_jobs.extend(self.scrape_remotive())

        print("🔍 [Scraper] Minerando Jobicy API...")
        raw_jobs.extend(self.scrape_jobicy())

        print("🔍 [Scraper] Minerando RemoteOK API...")
        raw_jobs.extend(self.scrape_remoteok())

        # Deduplicação inteligente por (empresa, título) e por url
        seen_keys: Set[str] = set()
        deduped_jobs: List[Dict[str, Any]] = []

        for j in raw_jobs:
            norm_comp = re.sub(r'[^a-z0-9]', '', j["company"].lower())
            norm_title = re.sub(r'[^a-z0-9]', '', j["title"].lower())
            key = f"{norm_comp}::{norm_title[:25]}"
            url_key = j.get("url", "").split("?")[0].rstrip("/")

            if key in seen_keys or (url_key and url_key in seen_keys):
                continue

            seen_keys.add(key)
            if url_key:
                seen_keys.add(url_key)
            deduped_jobs.append(j)

        # Avalia ATS match de cada vaga com o perfil de Márcio
        print(f"📊 [Scraper] Calculando ATS Match e Índice de Facilidade para {len(deduped_jobs)} vagas...")
        for job in deduped_jobs:
            raw_tags = job.get("tags", [])
            flat_tags = []
            for t in raw_tags:
                if isinstance(t, list):
                    flat_tags.extend([str(item) for item in t])
                elif t is not None:
                    flat_tags.append(str(t))
            job["tags"] = flat_tags

            jd_sample = f"{job['title']}\n{job['description']}\n{' '.join(flat_tags)}"
            eval_res = self.scorer.evaluate(jd_sample, MARCIO_PROFILE)
            job["ats_match"] = round(eval_res["total_score"], 1)

            # Ranking final pondera Facilidade (65%) e ATS Match (35%)
            job["composite_score"] = round((job["ease_score"] * 0.65) + (job["ats_match"] * 0.35), 1)

        # Ordena pelo score composto (as mais fáceis de entrar hoje e com melhor fit no topo)
        deduped_jobs.sort(key=lambda x: x["composite_score"], reverse=True)
        self.jobs = deduped_jobs
        return deduped_jobs

    def generate_html_dashboard(self, output_path: Path) -> Path:
        """Gera dashboard visual em HTML com links 1-clique e pitch de candidatura."""
        rows_html = ""
        for i, j in enumerate(self.jobs, 1):
            badge_color = "bg-emerald-500/10 text-emerald-400 border-emerald-500/30" if j["ease_score"] >= 92 else "bg-sky-500/10 text-sky-400 border-sky-500/30"
            tags_html = "".join([f'<span class="px-2 py-0.5 bg-slate-800 text-slate-300 rounded text-[10px] mr-1 mb-1 inline-block">#{t}</span>' for t in j.get("tags", [])])

            rows_html += f"""
            <div class="bg-slate-900 border border-slate-800 hover:border-sky-500/50 rounded-2xl p-5 transition shadow-xl flex flex-col justify-between group">
              <div>
                <div class="flex items-start justify-between gap-2 mb-2">
                  <span class="px-2.5 py-1 rounded-full text-[11px] font-bold border {badge_color}">
                    {j.get('badge', 'VAGA GLOBAL')}
                  </span>
                  <div class="text-right">
                    <span class="text-lg font-black text-amber-400">{j['composite_score']}</span>
                    <span class="text-[9px] text-slate-400 block uppercase tracking-wider font-semibold">Índice Facilidade</span>
                  </div>
                </div>

                <h3 class="text-base font-bold text-white mb-1 leading-snug group-hover:text-sky-300 transition">
                  {j['title']}
                </h3>
                <div class="text-xs text-sky-400 font-semibold mb-2">
                  🏢 {j['company']} • 📍 {j['location']}
                </div>

                <div class="p-3 bg-slate-950 rounded-xl border border-slate-800/80 mb-3 text-xs">
                  <div class="text-emerald-400 font-bold mb-1 flex items-center gap-1">
                    <span>💰</span> {j['salary']}
                  </div>
                  <div class="text-amber-300 font-medium text-[11px] leading-relaxed">
                    {j['ease_reason']}
                  </div>
                </div>

                <p class="text-xs text-slate-300 line-clamp-3 leading-relaxed mb-3">
                  {j['description']}
                </p>

                <div class="flex flex-wrap mb-4">
                  {tags_html}
                </div>
              </div>

              <div class="pt-3 border-t border-slate-800 flex items-center justify-between gap-3">
                <div class="text-[11px] text-slate-400">
                  ATS Match: <b class="text-emerald-400">{j['ats_match']}%</b> • Fonte: <span class="text-slate-300">{j['source']}</span>
                </div>
                <a href="{j['url']}" target="_blank" 
                   class="px-4 py-2 bg-gradient-to-r from-sky-500 to-indigo-600 hover:from-sky-400 hover:to-indigo-500 text-white font-bold rounded-xl text-xs transition shadow-md shadow-sky-500/20 flex items-center gap-1.5 whitespace-nowrap">
                  🚀 Aplicar Agora &rarr;
                </a>
              </div>
            </div>
            """

        html_content = f"""<!DOCTYPE html>
<html lang="pt-BR" class="dark">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>🌍 Radar de Vagas Globais Mais Fáceis Hoje — USD & EUR</title>
  <script src="https://cdn.tailwindcss.com"></script>
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&family=JetBrains+Mono:wght@400;600&display=swap" rel="stylesheet">
  <style>
    body {{ font-family: 'Inter', sans-serif; }}
    code {{ font-family: 'JetBrains Mono', monospace; }}
  </style>
</head>
<body class="bg-slate-950 text-slate-100 min-h-screen flex flex-col antialiased">
  <!-- Header -->
  <header class="border-b border-slate-800 bg-slate-900/80 backdrop-blur sticky top-0 z-50 px-6 py-4 flex items-center justify-between">
    <div class="flex items-center gap-3">
      <div class="w-10 h-10 rounded-xl bg-gradient-to-tr from-emerald-500 to-sky-600 flex items-center justify-center font-bold text-white text-xl shadow-lg shadow-emerald-500/20">
        🌍
      </div>
      <div>
        <h1 class="text-lg font-bold bg-gradient-to-r from-emerald-400 via-sky-300 to-indigo-300 bg-clip-text text-transparent">
          Vagas Fora do Brasil — Foco: Mais Fáceis & Contratação Imediata Hoje
        </h1>
        <p class="text-xs text-slate-400">
          Candidato: Marcio Krefta Fontella • Regime: Independent Contractor B2B (USD / EUR) • Remoto 100%
        </p>
      </div>
    </div>
    <div class="flex items-center gap-3">
      <span class="px-3 py-1 bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 rounded-full text-xs font-semibold">
        {len(self.jobs)} Oportunidades Auditadas
      </span>
      <a href="http://127.0.0.1:8099" target="_blank"
         class="px-3 py-1 bg-sky-600 hover:bg-sky-500 text-xs font-bold rounded-lg text-white shadow transition">
        🎯 Painel ATS SaaS
      </a>
    </div>
  </header>

  <!-- Banner Estratégico -->
  <div class="bg-gradient-to-r from-indigo-950/70 via-slate-900 to-emerald-950/60 border-b border-slate-800 px-6 py-4">
    <div class="max-w-7xl mx-auto flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
      <div>
        <h2 class="text-sm font-bold text-emerald-300 flex items-center gap-2">
          ⚡ Como Começar a Ganhar em Dólar Hoje (Sem Esperar Semanas de RH):
        </h2>
        <p class="text-xs text-slate-300 mt-1 max-w-4xl leading-relaxed">
          <b>1. Plataformas de Teste Prático (Outlier, Alignerr, DataAnnotation):</b> Início imediato após teste técnico online de Python/Lógica de IA. Pagamento semanal de $25 a $60 USD/h via PayPal/Deel.<br>
          <b>2. LinkedIn Hacks (2h e 24h):</b> Vagas postadas nos últimos minutos com menos de 5 candidatos. Seja o primeiro na tela do recrutador.
        </p>
      </div>
      <div class="flex flex-wrap gap-2">
        <a href="https://outlier.ai/expert" target="_blank"
           class="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-xs font-bold rounded-lg text-white shadow transition flex items-center gap-1">
          🚀 Outlier.ai ($25-$45/h)
        </a>
        <a href="https://www.alignerr.com/" target="_blank"
           class="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-xs font-bold rounded-lg text-white shadow transition flex items-center gap-1">
          🚀 Alignerr ($35-$60/h)
        </a>
      </div>
    </div>
  </div>

  <!-- Grid de Vagas -->
  <main class="flex-1 max-w-7xl w-full mx-auto p-6">
    <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {rows_html}
    </div>
  </main>

  <footer class="border-t border-slate-800 p-6 text-center text-xs text-slate-500">
    BigTech ATS Radar & Scraper Soberano • Desenvolvido para Marcio Krefta Fontella • ADS ETEP • GitHub Pull Shark Gold x4
  </footer>
</body>
</html>
"""
        output_path.write_text(html_content, encoding="utf-8")
        return output_path

    def generate_text_briefing(self, output_path: Path) -> Path:
        """Gera roteiro com as instruções de envio e pitch pronto em inglês/português."""
        lines = [
            "# 🌍 VAGAS INTERNACIONAIS MAIS FÁCEIS PARA COMEÇAR HOJE (USD / EUR)",
            f"Atualizado em: {datetime.now().strftime('%d/%m/%Y %H:%M')}",
            f"Candidato: Marcio Krefta Fontella (github.com/kreftamarcio)",
            "",
            "================================================================================",
            "⚡ TOP 1: CATEGORIA CONTRATAÇÃO IMEDIATA (ENTRADA HOJE VIA TESTE ONLINE)",
            "================================================================================",
            "Estas empresas não fazem processo seletivo tradicional com semanas de RH.",
            "O onboarding é feito por teste prático de código Python / lógica de IA.",
            "Passou no teste, você já tem acesso ao painel de tarefas e recebe em Dólar semanalmente.",
            ""
        ]

        for i, j in enumerate(self.jobs[:8], 1):
            lines.extend([
                f"[{i}] {j['title']}",
                f"    Empresa: {j['company']}",
                f"    Salário: {j['salary']}",
                f"    Facilidade: {j['ease_score']}/100 — {j['ease_reason']}",
                f"    Link Direto: {j['url']}",
                f"    Tags: {', '.join(j.get('tags', []))}",
                ""
            ])

        lines.extend([
            "================================================================================",
            "🚀 PITCH PRONTO PARA COPIAR E COLAR (COVER LETTER EM INGLÊS):",
            "================================================================================",
            """Hi Team,

I am writing to express my strong interest in this position.

As a dedicated Python Specialist with high-velocity software automation expertise, I specialize in building robust pipelines, data processing workflows, and evaluating complex AI code structures. 

Key qualifications I bring:
- Advanced Python & Data Ecosystem: Direct proficiency with Python, SQL, DuckDB, Polars, Pytest, Docker, and CI/CD automation.
- Proven Delivery & Consistency: Recognized with GitHub's Pull Shark Gold badge (Tier 4 / x4) with over 1,660 atomic, audited Pull Requests merged (github.com/kreftamarcio).
- Systematic & Analytical Mindset: Neurodivergent professional with deep hyperfocus, high code-hygiene standards, and complete autonomy in 100% remote asynchronous environments.
- Ready to Start Immediately: Available as an Independent Contractor (B2B International Invoice) with zero visa overhead.

Portfolio & Profile:
- GitHub: https://github.com/kreftamarcio
- LinkedIn: https://linkedin.com/in/marcio-krefta-fontella-184a4b2b6

Thank you for your time and consideration.

Best regards,
Marcio Krefta Fontella
Florianópolis, Brazil (UTC-3 / Available for US & European overlap)
WhatsApp: +55 (48) 99180-2647"""
        ])

        output_path.write_text("\n".join(lines), encoding="utf-8")
        return output_path


def main():
    scraper = GlobalJobScraper()
    jobs = scraper.run_all()
    print(f"\n✅ Total de vagas globais mineradas (sem duplicatas): {len(jobs)}")

    # Gera Dashboard HTML na Área de Trabalho
    html_out = Path("/home/doido/Área de trabalho/RADAR_VAGAS_EXTERIOR_HOJE.html")
    scraper.generate_html_dashboard(html_out)
    print(f"📄 Dashboard visual gerado: {html_out}")

    # Gera Briefing TXT na Área de Trabalho
    txt_out = Path("/home/doido/Área de trabalho/VAGAS_EXTERIOR_MAIS_FACEIS_HOJE.txt")
    scraper.generate_text_briefing(txt_out)
    print(f"📄 Roteiro de aplicação gerado: {txt_out}")

    # Gera script de abertura rápida
    launcher_out = Path("/home/doido/Área de trabalho/ABRIR_VAGAS_MAIS_FACEIS_HOJE.sh")
    top_urls = [j["url"] for j in jobs[:6] if j.get("url")]
    urls_args = " ".join([f'"{u}"' for u in top_urls])
    
    script_sh = f"""#!/usr/bin/env bash
echo "🚀 Abrindo as vagas mais fáceis de conseguir hoje no Google Chrome..."
google-chrome "file://{html_out}" {urls_args} >/dev/null 2>&1 &
echo "✅ Abas abertas! Boa candidatura, Márcio!"
"""
    launcher_out.write_text(script_sh, encoding="utf-8")
    launcher_out.chmod(0o755)
    print(f"🚀 Launcher executável gerado: {launcher_out}")


if __name__ == "__main__":
    main()
