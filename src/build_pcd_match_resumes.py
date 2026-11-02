#!/usr/bin/env python3
"""
build_pcd_match_resumes.py
Gera currículos em PDF de alta definição (ReportLab) com diagramação suíça profissional,
100% legíveis por robôs ATS (Greenhouse, Lever, Workday, Gupy) para vagas PcD.
Inclui a URL oficial do LinkedIn e salva diretamente na Área de Trabalho e no Hub.
"""

import os
import sys
import shutil
from pathlib import Path
from reportlab.lib.pagesizes import letter
from reportlab.lib import colors
from reportlab.platypus import (
    SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle, HRFlowable, KeepTogether
)
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.lib.enums import TA_CENTER, TA_LEFT, TA_RIGHT, TA_JUSTIFY

HUB_ROOT = Path("/home/doido/05_meu_hub_privado/ai-engineer-skills-hub")
OUTPUT_HUB = HUB_ROOT / "data" / "resumes_pdf"
OUTPUT_DESKTOP = Path.home() / "Área de trabalho"
OUTPUT_HUB.mkdir(parents=True, exist_ok=True)

LINKEDIN_URL = "https://www.linkedin.com/in/marcio-krefta-fontella-184a4b2b6/"
GITHUB_URL = "https://github.com/kreftamarcio"
EMAIL = "kreftamarcio1@gmail.com"
PHONE = "+55 (48) 98480-0082"
LOCATION = "Florianópolis, SC, Brasil"

def get_reportlab_styles():
    styles = getSampleStyleSheet()

    COLOR_PRIMARY = colors.HexColor("#0f172a")     # Slate 900
    COLOR_ACCENT = colors.HexColor("#1d4ed8")      # Royal Blue 700
    COLOR_TEXT = colors.HexColor("#1e293b")        # Slate 800
    COLOR_MUTED = colors.HexColor("#475569")       # Slate 600

    styles.add(ParagraphStyle(
        name="PCDName",
        fontName="Helvetica-Bold",
        fontSize=18,
        leading=20,
        textColor=COLOR_PRIMARY,
        spaceAfter=2
    ))

    styles.add(ParagraphStyle(
        name="PCDTitle",
        fontName="Helvetica-Bold",
        fontSize=10.5,
        leading=13,
        textColor=COLOR_ACCENT,
        spaceAfter=4
    ))

    styles.add(ParagraphStyle(
        name="PCDContact",
        fontName="Helvetica",
        fontSize=8,
        leading=10.5,
        textColor=COLOR_MUTED,
        spaceAfter=6
    ))

    styles.add(ParagraphStyle(
        name="PCDSection",
        fontName="Helvetica-Bold",
        fontSize=9.5,
        leading=12,
        textColor=COLOR_PRIMARY,
        spaceBefore=6,
        spaceAfter=3,
        textTransform="uppercase"
    ))

    styles.add(ParagraphStyle(
        name="PCDJobRole",
        fontName="Helvetica-Bold",
        fontSize=9,
        leading=11,
        textColor=COLOR_PRIMARY,
        spaceAfter=1
    ))

    styles.add(ParagraphStyle(
        name="PCDJobMeta",
        fontName="Helvetica-Oblique",
        fontSize=7.5,
        leading=9.5,
        textColor=COLOR_MUTED,
        spaceAfter=2
    ))

    styles.add(ParagraphStyle(
        name="PCDBody",
        fontName="Helvetica",
        fontSize=8,
        leading=10.5,
        textColor=COLOR_TEXT,
        alignment=TA_LEFT,
        spaceAfter=3
    ))

    styles.add(ParagraphStyle(
        name="PCDBullet",
        fontName="Helvetica",
        fontSize=8,
        leading=10.5,
        textColor=COLOR_TEXT,
        leftIndent=10,
        firstLineIndent=-6,
        spaceAfter=2
    ))

    return styles

def build_pdf(filename: str, resume_data: dict):
    filepath_hub = OUTPUT_HUB / filename
    filepath_desktop = OUTPUT_DESKTOP / filename
    
    doc = SimpleDocTemplate(
        str(filepath_hub),
        pagesize=letter,
        leftMargin=36,
        rightMargin=36,
        topMargin=32,
        bottomMargin=32
    )

    styles = get_reportlab_styles()
    story = []

    # Header
    story.append(Paragraph("MARCIO KREFTA FONTELLA", styles["PCDName"]))
    story.append(Paragraph(resume_data["title"], styles["PCDTitle"]))
    contact_line = f"{LOCATION} | {PHONE} | {EMAIL} | <a href='{LINKEDIN_URL}'><u>LinkedIn</u></a> | <a href='{GITHUB_URL}'><u>GitHub</u></a>"
    story.append(Paragraph(contact_line, styles["PCDContact"]))
    pcd_badge = "<b>Enquadramento PcD (Laudo Médico Vitalvida 30/10/2026 - Dra. Alícia):</b> CID-10 F31.2 + F90.0 | Lei 13.146/15 (LBI) e Art. 93 da Lei 8.213/91 | Adaptação: 100% Remoto & Comunicação Assíncrona"
    story.append(Paragraph(pcd_badge, styles["PCDContact"]))
    
    story.append(HRFlowable(width="100%", thickness=1, color=colors.HexColor("#cbd5e1"), spaceBefore=2, spaceAfter=5))

    # Resumo
    story.append(Paragraph("Resumo Profissional & Diferencial Técnico", styles["PCDSection"]))
    story.append(Paragraph(resume_data["summary"], styles["PCDBody"]))
    story.append(HRFlowable(width="100%", thickness=0.5, color=colors.HexColor("#e2e8f0"), spaceBefore=3, spaceAfter=4))

    # Competências
    story.append(Paragraph("Competências Técnicas & Tecnologias", styles["PCDSection"]))
    for skill in resume_data["skills"]:
        story.append(Paragraph(f"• <b>{skill['category']}:</b> {skill['items']}", styles["PCDBullet"]))
    story.append(HRFlowable(width="100%", thickness=0.5, color=colors.HexColor("#e2e8f0"), spaceBefore=3, spaceAfter=4))

    # Métricas / Telemetria
    story.append(Paragraph("Telemetria & Impacto em Produção", styles["PCDSection"]))
    for metric in resume_data["metrics"]:
        story.append(Paragraph(f"• <b>{metric['label']}:</b> {metric['desc']}", styles["PCDBullet"]))
    story.append(HRFlowable(width="100%", thickness=0.5, color=colors.HexColor("#e2e8f0"), spaceBefore=3, spaceAfter=4))

    # Experiência
    story.append(Paragraph("Experiência Profissional Relevante", styles["PCDSection"]))
    for exp in resume_data["experience"]:
        story.append(Paragraph(f"{exp['role']} — <b>{exp['company']}</b>", styles["PCDJobRole"]))
        story.append(Paragraph(f"{exp['period']} | {exp['location']}", styles["PCDJobMeta"]))
        for b in exp["bullets"]:
            story.append(Paragraph(f"• {b}", styles["PCDBullet"]))
        story.append(Spacer(1, 3))
    story.append(HRFlowable(width="100%", thickness=0.5, color=colors.HexColor("#e2e8f0"), spaceBefore=3, spaceAfter=4))

    # Formação e Honrarias
    story.append(Paragraph("Formação & Reconhecimentos Oficiais", styles["PCDSection"]))
    story.append(Paragraph("• <b>Graduação em Análise e Desenvolvimento de Sistemas (ADS)</b> — Em andamento.", styles["PCDBullet"]))
    story.append(Paragraph("• <b>GitHub Developer Program — Pull Shark Gold (Tier 4 / x4 Máximo):</b> Mais de 1.660 PRs atômicos mergeados em esteiras automatizadas de CI/CD.", styles["PCDBullet"]))
    story.append(Paragraph("• <b>Metodologia Neurodivergente de Alta Performance:</b> Aplicação do hiperfoco em resolução cirúrgica de gargalos algorítmicos e auditoria de código sem alucinações.", styles["PCDBullet"]))

    doc.build(story)
    # Copia para Área de Trabalho
    shutil.copy2(filepath_hub, filepath_desktop)
    print(f"✓ PDF gerado com sucesso: {filepath_desktop}")

def main():
    # 1. CURRÍCULO MASTER OFICIAL PARA O LINKEDIN (O Campeão para Recrutadores)
    master_resume = {
        "title": "Lead Prompt Architect & Senior AI Context Engineer (Vaga Afirmativa / Exclusiva PcD)",
        "summary": "Arquiteto Líder de Prompts e Engenheiro de Contexto de IA com foco em <b>Python 3.12+ (AsyncIO), microsserviços de ultra-baixa latência, Model Context Protocol (MCP) e engenharia de contexto determinística</b>. Detentor da honraria máxima <b>GitHub Pull Shark Gold (Tier 4 / x4)</b> com mais de <b>1.660 PRs atômicos mergeados</b>. Experiência de produção em backends assíncronos construídos sobre <b>FastAPI, Granian (Rust Hyper engine) e Pydantic v2 (Strict Mode)</b>, alcançando latência sub-22ms no p95 sob 60 chamadas concorrentes. Pioneiro em sistemas de prefix caching que reduzem em 73.2% a latência TTFT e garantem >85% de taxa de reuso de KV-cache.",
        "skills": [
            {"category": "Backend & Linguagens", "items": "Python 3.10/3.11/3.12+ (AsyncIO, AnyIO), FastAPI, Pydantic v2, Granian (Rust Hyper ASGI), SQLModel, Celery, RESTful APIs, SSE, Webhooks."},
            {"category": "Engenharia de IA & MCP", "items": "Model Context Protocol (JSON-RPC 2.0 streaming sobre stdio e SSE), DSPy, RAG Avançado, Vector Search, Delimitadores Ontológicos e Groundedness NLI."},
            {"category": "Bancos de Dados & Caching", "items": "PostgreSQL (pgvector), DuckDB (OLAP & Parquet), Redis / Upstash, SQLite, Apache Arrow Zero-Copy."},
            {"category": "Qualidade, Testes & DevOps", "items": "Pytest, TDD, Mypy, Ruff, Git, GitHub Actions (CI/CD), Docker, Linux x86_64, Assinaturas SHA-256 e LGPD."}
        ],
        "metrics": [
            {"label": "Sub-22ms no p95 em ASGI", "desc": "FastAPI sobre Granian com heap freezing (p50: 18.86 ms, p95: 21.77 ms) sob 60 requisições simultâneas."},
            {"label": "1.660+ PRs Mergeados no GitHub", "desc": "Reconhecimento máximo Pull Shark Gold x4 em esteiras automatizadas de entrega contínua."},
            {"label": ">85% Reuso de KV-Cache & -73.2% TTFT", "desc": "Prefix caching e contratos determinísticos reduzindo o Time-To-First-Token de 1.420ms para 380ms."},
            {"label": "33/33 Subsistemas Certificados", "desc": "Hub auditado com 100% de aprovação e zero falhas de regressão sob hashes auditáveis."}
        ],
        "experience": [
            {
                "role": "Arquiteto Líder de Prompts & Engenheiro de Contexto de IA",
                "company": "Q1 Digital & Q1 by Taco",
                "period": "2024 – Presente",
                "location": "Florianópolis, SC (Remoto)",
                "bullets": [
                    "Desenvolveu e manteve backends assíncronos para 5 aplicações SaaS em produção (Q1 WhatsApp OS, Taco Clip, Vagas Radar v2.18, Q1 Imob e Q1B2B) com 100% de testes automatizados.",
                    "Projetou microsserviços FastAPI sobre Granian (Rust) e Pydantic v2, atingindo latência p95 < 22ms com heap freezing e zero garbage-collection overhead.",
                    "Implementou barramento Model Context Protocol (MCP) com streaming JSON-RPC 2.0 e detecção ativa de desconexão (request.is_disconnected()), eliminando vazamentos de sockets.",
                    "Construiu pipelines de ingestão e analytics em DuckDB e pgvector sobre arquivos Parquet em tempo real sem gargalos de CPU."
                ]
            }
        ]
    }

    # 2. CURRÍCULO SKEELO & BOTICÁRIO (Foco Backend Python, APIs e Microsserviços)
    skeelo_resume = {
        "title": "Desenvolvedor Python & Especialista em Automação de IA (Vaga Exclusiva PcD)",
        "summary": "Engenheiro Backend especializado em <b>Python 3.12+, FastAPI, microsserviços orientados a eventos e bancos de dados relacionais e analíticos</b>. Comprovada capacidade de entrega através de <b>1.660+ PRs atômicos mergeados no GitHub (Pull Shark Gold x4)</b>. Domínio de contratos estritos com Pydantic v2, pools de conexões assíncronas com PostgreSQL e DuckDB, mensageria e testes automatizados com Pytest.",
        "skills": [
            {"category": "Linguagem & Backend", "items": "Python 3.12+ (AsyncIO, AnyIO), FastAPI, Pydantic v2 (Strict Mode), SQLModel, SQLAlchemy, Flask, RESTful APIs, JSON-RPC."},
            {"category": "Bancos & Concorrência", "items": "PostgreSQL, DuckDB (OLAP & Parquet), Redis, SQLite, migrações de dados, pool de sockets assíncronos."},
            {"category": "Arquitetura & Resiliência", "items": "Microsserviços, Circuit Breaker com Jitter decorrelacionado, RFC 7807 (Problem Details), Clean Architecture."},
            {"category": "DevOps & CI/CD", "items": "Git, GitHub Actions, Docker, Pytest, Cobertura de Testes Unitários e de Integração, Linux x86_64."}
        ],
        "metrics": [
            {"label": "Latência p95 Sub-22ms", "desc": "FastAPI + Granian com garbage collection otimizado sob concorrência de 60 conexões ativas."},
            {"label": "1.660+ PRs de Alta Densidade", "desc": "Velocidade e consistência cirúrgica em Git e integração contínua sem quebras de release."},
            {"label": "Zero Conexões Órfãs", "desc": "Mapeamento ativo de cancelamento de requisições prevenindo bloqueios em pools de banco."}
        ],
        "experience": [
            {
                "role": "Especialista em Automação & Contexto de IA",
                "company": "Q1 Digital & Q1 by Taco",
                "period": "2024 – Presente",
                "location": "Florianópolis, SC (Remoto)",
                "bullets": [
                    "Desenvolveu arquitetura de microsserviços de dados e integrações RESTful para plataformas SaaS ativas com alta disponibilidade.",
                    "Construiu APIs assíncronas de alta concorrência com FastAPI e Pydantic v2 com validação estrita de schemas em tempo de execução.",
                    "Automatizou pipelines completos de testes no GitHub Actions com cobertura Pytest superior a 90% e linters Ruff/Mypy."
                ]
            }
        ]
    }

    # 3. CURRÍCULO CIELO (Foco Engenharia de Software, Confiabilidade e Alta Disponibilidade)
    cielo_resume = {
        "title": "Especialista em Sistemas Agênticos & Confiabilidade de IA (Vaga Exclusiva PcD)",
        "summary": "Especialista em Contexto e Automação focado em <b>sistemas resilientes, integridade transacional, arquiteturas distribuídas e automação contínua</b>. Autoridade em esteiras de integração contínua (1.660+ PRs no GitHub com honraria Pull Shark Gold x4). Especialista em padrões de confiabilidade (Circuit Breaker, Idempotência de transações, RFC 7807) e conformidade legal rigorosa.",
        "skills": [
            {"category": "Engenharia de Software", "items": "Python 3.12+, FastAPI, Granian (Rust Hyper engine), Pydantic v2, Orientação a Objetos, Design Patterns, TDD."},
            {"category": "Confiabilidade & Transações", "items": "Tratamento de falhas determinístico, Exponential Backoff, Idempotency Keys, Circuit Breaker, Logs estruturados."},
            {"category": "Bancos & Dados", "items": "PostgreSQL, DuckDB, Redis, Parquet, Apache Arrow Zero-Copy buffers."},
            {"category": "Segurança & Governança", "items": "LGPD, Assinatura Criptográfica SHA-256 e ED25519, OWASP Security Standards, Git CI/CD."}
        ],
        "metrics": [
            {"label": "33/33 Subsistemas Auditados", "desc": "Certificação formal de segurança e confiabilidade com zero vulnerabilidades críticas."},
            {"label": "1.660+ PRs Atômicos", "desc": "Histórico comprovado de disciplina em versionamento semântico e code reviews rigorosos."},
            {"label": "Sub-22ms p95 em Carga", "desc": "Benchmarking comprovado sob concorrência sustentada com zero degradação de serviço."}
        ],
        "experience": [
            {
                "role": "Arquiteto de Contexto de Plataforma",
                "company": "Q1 Digital & Q1 by Taco",
                "period": "2024 – Presente",
                "location": "Florianópolis, SC (Remoto)",
                "bullets": [
                    "Estruturou microsserviços transacionais com tratamento idempotente de payloads e isolamento seguro contra falhas em cascata.",
                    "Implementou esteiras CI/CD seguras no GitHub Actions com checagens estáticas e testes de regressão automatizados.",
                    "Garantiu rastreabilidade criptográfica de código e total aderência às normas de privacidade de dados (LGPD)."
                ]
            }
        ]
    }

    # 4. CURRÍCULO AI/R COMPASS UOL (Foco AI Engineering, Agentes e Model Context Protocol)
    air_resume = {
        "title": "Senior AI Engineer — Agentic Systems & Context Architecture (Vaga Afirmativa PcD)",
        "summary": "Engenheiro de Inteligência Artificial especializado na <b>orquestração determinística de LLMs, arquitetura de sistemas multi-agente e infraestrutura Model Context Protocol (MCP)</b>. Criador do ecossistema de prefix caching determinístico que alcança <b>>85% de taxa de reuso de KV-cache e reduz em 73.2% o TTFT</b>. Histórico técnico público com mais de <b>1.660 PRs mergeados no GitHub (Pull Shark Gold x4)</b>.",
        "skills": [
            {"category": "Engenharia de IA & Agentes", "items": "Model Context Protocol (stdio & SSE), Swarm Orchestration, DSPy, RAG Avançado, pgvector, Upstash Vector."},
            {"category": "Modelos & Inferência", "items": "Google Gemini 3 Flash / Pro, Claude 3.5 Sonnet, GPT-4o, Cloudflare Workers AI (Llama 3.3 70B & DeepSeek R1)."},
            {"category": "Otimização & Segurança", "items": "Prefix Caching, RadixAttention, Poda Heurística de Tokens, Contenção de Prompt Injection (OWASP LLM01)."},
            {"category": "Backend de IA", "items": "Python 3.12+, FastAPI, Granian ASGI, Pydantic v2 (Strict Mode), DuckDB, Apache Arrow, Docker."}
        ],
        "metrics": [
            {"label": "-73.2% Latência TTFT", "desc": "Tempo até o primeiro token reduzido de 1.420ms para 380ms via prefix caching determinístico."},
            {"label": ">85% Reuso de KV-Cache", "desc": "Economia massiva de custos e redução de latência em diálogos multi-turn de agentes."},
            {"label": "100% Contenção OWASP LLM01", "desc": "Blindagem multi-camada contra injeções de prompt em produção homologada."}
        ],
        "experience": [
            {
                "role": "Arquiteto Líder de IA & Engenheiro de Contexto",
                "company": "Q1 Digital & Q1 by Taco",
                "period": "2024 – Presente",
                "location": "Florianópolis, SC (Remoto)",
                "bullets": [
                    "Projetou e homologou em produção os prompts determinísticos e fluxos agênticos para 5 aplicações ativas com 100% de precisão.",
                    "Implementou servidores Model Context Protocol (MCP) com streaming JSON-RPC 2.0 e schemas tipados para consumo de ferramentas por LLMs.",
                    "Criou pipelines de avaliação contínua com DSPy para monitorar drift epistêmico e garantir fidelidade causal de raciocínio."
                ]
            }
        ]
    }

    print("\n" + "="*70)
    print("🚀 INICIANDO GERAÇÃO DOS CURRÍCULOS ATS PCD EM PDF DE ALTA DEFINIÇÃO")
    print("="*70)

    build_pdf("CURRICULO_MARCIO_KREFTA_PCD_MASTER_ATS.pdf", master_resume)
    build_pdf("CURRICULO_PCD_SKEELO_BOTICARIO_BACKEND.pdf", skeelo_resume)
    build_pdf("CURRICULO_PCD_CIELO_SOFTWARE_ENGINEER.pdf", cielo_resume)
    build_pdf("CURRICULO_PCD_AIR_COMPASS_AI_ENGINEER.pdf", air_resume)

    print("\n✅ TODOS OS 4 CURRÍCULOS PCD FORAM GERADOS E SALVOS NA ÁREA DE TRABALHO!")

if __name__ == "__main__":
    main()

