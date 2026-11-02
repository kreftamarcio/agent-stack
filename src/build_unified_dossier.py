#!/usr/bin/env python3
"""
build_unified_dossier.py
Currículo Oficial de Marcio Krefta Fontella:
- Desenvolvedor Python Especialista | MCP Servers & Cloudflare R2 | DevOps Salesforce
- Habilidades Extremas e Homologadas:
  * Model Context Protocol (MCP Servers - stdio e SSE com JSON-RPC 2.0)
  * Cloudflare R2 (S3-Compatible Object Storage, Presigned URLs, Zero-Egress)
  * DevOps em Salesforce (Salesforce CLI 'sf', GitHub Actions CI/CD de Metadados)
- Graduando em Análise e Desenvolvimento de Sistemas (ADS) — Centro Universitário ETEP
- Formação Autodidata em Python & Certificações:
  * Google for Developers, AWS, ClickUp University, Linux, DataCamp, LinkedIn Learning,
    Alura, Rocketseat, B7Web, Coursera e Udemy.
- Neurodivergente / PcD (Laudo Vitalvida 30/10/2026 - Dra. Alícia - CIDs F31.2 + F90.0)
- 100% de conformidade com a legislação brasileira (zero menção a 'engenheiro de software').
"""

import os
import subprocess
from pathlib import Path
from reportlab.lib.pagesizes import A4
from reportlab.lib import colors
from reportlab.platypus import (
    SimpleDocTemplate, Paragraph, Spacer, HRFlowable, PageBreak
)
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.lib.enums import TA_JUSTIFY

DESKTOP = Path("/home/doido/Área de trabalho")
CURRICULOS_DIR = DESKTOP / "Currículos"
CURRICULOS_DIR.mkdir(parents=True, exist_ok=True)

LINKEDIN_URL = "https://www.linkedin.com/in/marcio-krefta-fontella-184a4b2b6/"
GITHUB_URL = "https://github.com/kreftamarcio"
EMAIL = "kreftamarcio1@gmail.com"
PHONE = "+55 (48) 98480-0082"
LOCATION = "Florianópolis, SC, Brasil"

def get_styles():
    styles = getSampleStyleSheet()

    COLOR_PRIMARY = colors.HexColor("#0f172a")     # Slate 900
    COLOR_ACCENT = colors.HexColor("#1d4ed8")      # Royal Blue 700
    COLOR_TEXT = colors.HexColor("#1e293b")        # Slate 800
    COLOR_MUTED = colors.HexColor("#475569")       # Slate 600

    styles.add(ParagraphStyle(
        name="DossierName",
        fontName="Helvetica-Bold",
        fontSize=18,
        leading=21,
        textColor=COLOR_PRIMARY,
        spaceAfter=2
    ))

    styles.add(ParagraphStyle(
        name="DossierTitle",
        fontName="Helvetica-Bold",
        fontSize=9.8,
        leading=12.5,
        textColor=COLOR_ACCENT,
        spaceAfter=3
    ))

    styles.add(ParagraphStyle(
        name="DossierContact",
        fontName="Helvetica",
        fontSize=8,
        leading=10.5,
        textColor=COLOR_MUTED,
        spaceAfter=3
    ))

    styles.add(ParagraphStyle(
        name="DossierBadge",
        fontName="Helvetica-Bold",
        fontSize=7.8,
        leading=10.5,
        textColor=colors.HexColor("#b91c1c"),
        spaceAfter=4
    ))

    styles.add(ParagraphStyle(
        name="DossierSection",
        fontName="Helvetica-Bold",
        fontSize=9.2,
        leading=11.5,
        textColor=COLOR_PRIMARY,
        spaceBefore=4.5,
        spaceAfter=2,
        textTransform="uppercase"
    ))

    styles.add(ParagraphStyle(
        name="DossierJobRole",
        fontName="Helvetica-Bold",
        fontSize=8.5,
        leading=10.5,
        textColor=COLOR_PRIMARY,
        spaceAfter=1
    ))

    styles.add(ParagraphStyle(
        name="DossierJobMeta",
        fontName="Helvetica-Oblique",
        fontSize=7.2,
        leading=9,
        textColor=COLOR_MUTED,
        spaceAfter=2
    ))

    styles.add(ParagraphStyle(
        name="DossierBody",
        fontName="Helvetica",
        fontSize=7.8,
        leading=10.5,
        textColor=COLOR_TEXT,
        alignment=TA_JUSTIFY,
        spaceAfter=2.5
    ))

    styles.add(ParagraphStyle(
        name="DossierBullet",
        fontName="Helvetica",
        fontSize=7.6,
        leading=10.2,
        textColor=COLOR_TEXT,
        leftIndent=10,
        firstLineIndent=-6,
        spaceAfter=1.8
    ))

    return styles

def build_2page_resume_pdf(output_path: Path):
    doc = SimpleDocTemplate(
        str(output_path),
        pagesize=A4,
        leftMargin=34,
        rightMargin=34,
        topMargin=24,
        bottomMargin=24
    )

    styles = get_styles()
    story = []

    # ==================== PÁGINA 1 ====================
    story.append(Paragraph("MARCIO KREFTA FONTELLA", styles["DossierName"]))
    story.append(Paragraph("Desenvolvedor Python Especialista | MCP Servers & Cloudflare R2 | DevOps Salesforce | ADS (ETEP)", styles["DossierTitle"]))
    contact = f"{LOCATION} | {PHONE} | {EMAIL} | <a href='{LINKEDIN_URL}'><u>LinkedIn</u></a> | <a href='{GITHUB_URL}'><u>GitHub</u></a>"
    story.append(Paragraph(contact, styles["DossierContact"]))
    badge = "<b>Condição PcD / Neurodivergente (Laudo Vitalvida 30/10/2026 - Dra. Alícia):</b> CID-10 F31.2 + F90.0 (CID-11 6C46) | Lei 13.146/15 (LBI) e Art. 93 da Lei 8.213/91 | Adaptações: 100% Remoto & Comunicação Assíncrona"
    story.append(Paragraph(badge, styles["DossierBadge"]))
    story.append(HRFlowable(width="100%", thickness=1, color=colors.HexColor("#cbd5e1"), spaceBefore=1, spaceAfter=3))

    story.append(Paragraph("Resumo Profissional & Habilidades Extremas em Python, MCP e Nuvem", styles["DossierSection"]))
    summary_text = (
        "Desenvolvedor autodidata e graduando em <b>Análise e Desenvolvimento de Sistemas (ADS) pelo Centro Universitário ETEP</b>, "
        "com <b>habilidades extremas e homologadas em Python 3.12+, arquitetura de MCP Servers (Model Context Protocol), Cloudflare R2 e DevOps corporativo em Salesforce</b>. "
        "Impulsionado por hiperfoco analítico neurodivergente (TDAH), possui sólida formação contínua através de imersões e certificações oficiais: "
        "<b>Google for Developers, AWS, DataCamp, Linux, ClickUp University, LinkedIn Learning, Alura, Rocketseat, B7Web, Coursera e Udemy</b>. "
        "Membro ativo do GitHub Developer Program com honraria máxima <b>Pull Shark Gold (Tier 4 / x4)</b> por mais de <b>1.660 PRs atômicos mergeados</b>. "
        "<b>Especialista em MCP Servers:</b> Constrói servidores MCP customizados de alta densidade em Python sobre stdio e SSE com streaming JSON-RPC 2.0, "
        "contratos estritos de schema (Pydantic v2 / JSON Schema) e ferramentas seguras para orquestração de LLMs. "
        "<b>Especialista em Cloudflare R2:</b> Integração completa com object storage compatível com API S3 (boto3/aioboto3), uploads concorrentes de alta velocidade, "
        "listagem com paginação por token, geração determinística de Presigned URLs com expiração controlada e arquitetura com <b>zero-egress fees (custo zero de tráfego)</b>. "
        "Constrói backends assíncronos de alta performance (FastAPI sobre Granian Rust Hyper engine), entregando <b>latência sub-22ms no p95</b>, "
        "<b>>85% de taxa de reuso de KV-cache</b> e <b>-73.2% de redução no Time-To-First-Token (TTFT)</b>."
    )
    story.append(Paragraph(summary_text, styles["DossierBody"]))
    story.append(HRFlowable(width="100%", thickness=0.5, color=colors.HexColor("#e2e8f0"), spaceBefore=2.5, spaceAfter=2.5))

    story.append(Paragraph("Competências Técnicas Homologadas: MCP Servers, Cloudflare R2 & Python", styles["DossierSection"]))
    skills = [
        ("Model Context Protocol (MCP Servers)", "Desenvolvimento e homologação de servidores MCP customizados em Python sobre stdio e streamable-http (SSE), streaming JSON-RPC 2.0, paginação de contexto, contratos tipados com Pydantic v2, circuit breakers e isolamento multi-ferramentas para modelos de fronteira."),
        ("Cloudflare R2 & Armazenamento em Nuvem", "Arquitetura e homologação de object storage Cloudflare R2 via S3-compatible API com boto3/aioboto3 assíncrono, upload de alta densidade, geração determinística de URLs pré-assinadas (Presigned URLs), paginação de buckets e custo zero de egress."),
        ("DevOps em Salesforce", "Automação de esteiras CI/CD com Salesforce CLI (sf / sfdx), deploy automatizado de metadados entre Sandboxes e Produção via GitHub Actions, versionamento semântico de componentes e governança sob LGPD."),
        ("Python Avançado & Assíncrono", "Python 3.10/3.11/3.12+ (AsyncIO, AnyIO, uvloop), validação em C/Rust com Pydantic v2 e msgspec, manipulação de AST, geradores assíncronos, Context Managers e decorators avançados."),
        ("Backends & APIs em Python", "FastAPI, Granian ASGI (Rust Hyper engine), Starlette, Flask, SQLModel, Celery, RESTful APIs de alta concorrência, Server-Sent Events (SSE), WebSockets e detecção ativa de desconexão (request.is_disconnected())."),
        ("Dados, Bancos & Vetores", "PostgreSQL (pgvector), DuckDB (OLAP & Parquet assíncrono), Redis / Upstash, SQLite, Apache Arrow Zero-Copy buffers, Pandas, Polars e DataCamp Data Foundations."),
        ("Linux, DevOps & Qualidade", "TDD, Pytest, Mypy, Ruff, Git, GitHub Actions (CI/CD), Docker, Linux x86_64 (Kernel Tuning & Bash), AWS Cloud Practitioner Foundations e Assinaturas Criptográficas SHA-256.")
    ]
    for cat, items in skills:
        story.append(Paragraph(f"• <b>{cat}:</b> {items}", styles["DossierBullet"]))
    story.append(HRFlowable(width="100%", thickness=0.5, color=colors.HexColor("#e2e8f0"), spaceBefore=2.5, spaceAfter=2.5))

    story.append(Paragraph("Telemetria & Benchmarks Homologados em Produção", styles["DossierSection"]))
    metrics = [
        ("MCP Servers & Cloudflare R2 Homologados", "Servidor mcp_cloudflare.py homologado e ativo em produção: ferramentas de upload para R2, Presigned URLs, inferência Workers AI (Llama 3.3 e DeepSeek R1) e monitoramento de túneis de borda com 100% de estabilidade."),
        ("Sub-22ms no p95 em Python ASGI", "FastAPI sobre Granian (Rust Hyper) com heap freezing (gc.freeze()), entregando p50: 18.86 ms, p95: 21.77 ms, p99: 22.04 ms sob 60 chamadas concorrentes com 100% de sucesso."),
        ("1.660+ PRs Mergeados no GitHub", "Consistência e disciplina máxima de versionamento semântico, rastreabilidade e integridade em esteiras de integração contínua."),
        (">85% Reuso de KV-Cache & -73.2% TTFT", "Redução do Time-To-First-Token de 1.420ms para 380ms via prefix caching determinístico e pré-compilação estática de contexto em Python."),
        ("33/33 Subsistemas Certificados", "Hub de automações auditado com zero falhas e integridade atestada sob hashes SHA-256 auditáveis.")
    ]
    for label, desc in metrics:
        story.append(Paragraph(f"• <b>{label}:</b> {desc}", styles["DossierBullet"]))

    story.append(PageBreak())

    # ==================== PÁGINA 2 ====================
    story.append(Paragraph("MARCIO KREFTA FONTELLA — Formação, Certificações & Experiência", styles["DossierTitle"]))
    story.append(HRFlowable(width="100%", thickness=1, color=colors.HexColor("#cbd5e1"), spaceBefore=1, spaceAfter=3))

    story.append(Paragraph("Formação Acadêmica & Certificações Técnicas Autodidatas", styles["DossierSection"]))
    story.append(Paragraph("• <b>Centro Universitário ETEP:</b> Graduação em Análise e Desenvolvimento de Sistemas (ADS) — Em andamento.", styles["DossierBullet"]))
    
    cert_items = [
        ("Google for Developers", "Cursos oficiais de desenvolvimento, fundamentos de IA, APIs e tecnologias de nuvem do Google."),
        ("Amazon Web Services (AWS)", "Fundamentos de computação em nuvem, arquitetura serverless e serviços essenciais de infraestrutura."),
        ("ClickUp University", "Certificações em gestão avançada de fluxos, automações de processos, ClickUp Brain e integrações de produtividade."),
        ("Linux & Infraestrutura", "Administração de sistemas Linux x86_64, automação em Bash, gerenciamento de daemons e otimização de I/O de kernel."),
        ("DataCamp", "Manipulação analítica de dados, Python para dados, consultas relacionais e preparação de pipelines analíticos."),
        ("LinkedIn Learning", "Trilhas de programação avançada, engenharia de prompts, arquitetura de sistemas e boas práticas de código."),
        ("Alura & Rocketseat", "Formações intensivas em Python, APIs RESTful assíncronas, microsserviços e ecossistemas modernos de desenvolvimento."),
        ("B7Web, Coursera & Udemy", "Lógica de programação avançada, Machine Learning prático, Docker e especializações em bancos de dados.")
    ]
    for institution, desc in cert_items:
        story.append(Paragraph(f"• <b>{institution}:</b> {desc}", styles["DossierBullet"]))
    story.append(HRFlowable(width="100%", thickness=0.5, color=colors.HexColor("#e2e8f0"), spaceBefore=2.5, spaceAfter=2.5))

    story.append(Paragraph("Experiência Prática Comprovada", styles["DossierSection"]))
    story.append(Paragraph("Desenvolvedor Python, Automações de IA & DevOps — <b>Q1 Digital & Q1 by Taco</b>", styles["DossierJobRole"]))
    story.append(Paragraph("2024 – Presente | Florianópolis, SC (Modelo 100% Remoto)", styles["DossierJobMeta"]))
    q1_bullets = [
        "<b>MCP Servers & Cloudflare R2:</b> Desenvolveu e homologou servidores Model Context Protocol (MCP) e integrações de nuvem com Cloudflare R2 para manipulação e sincronização de dados analíticos sem custo de tráfego de saída.",
        "<b>DevOps Corporativo em Salesforce:</b> Automatizou esteiras de CI/CD utilizando Salesforce CLI (sf), GitHub Actions e assinaturas criptográficas de commits (SHA-256 e ED25519), viabilizando deploys semânticos de metadados sem drift de release e total governança sob a LGPD.",
        "Desenvolveu e manteve backends assíncronos em Python e automações de IA para 5 aplicações ativas em produção (Q1 WhatsApp OS, Taco Clip, Vagas Radar v2.18, Q1 Imob e Q1B2B) com 100% de testes automatizados.",
        "Construiu microsserviços FastAPI sobre Granian (Rust Hyper engine) e Pydantic v2 (Strict Mode), alcançando latência p95 < 22ms com zero sobrecarga de garbage collection.",
        "Implementou barramento Model Context Protocol (MCP) em Python com streaming JSON-RPC 2.0 e cancelamento ativo de conexões desfeitas (request.is_disconnected()), eliminando vazamentos de sockets.",
        "Construiu pipelines analíticos em DuckDB e pgvector para processamento de arquivos Parquet em tempo real sem concorrência de I/O em disco."
    ]
    for b in q1_bullets:
        story.append(Paragraph(f"• {b}", styles["DossierBullet"]))
    story.append(Spacer(1, 2))

    story.append(Paragraph("Projetos Autorais em Python & Ecossistema Aberto (Open Source)", styles["DossierSection"]))
    projects = [
        ("Servidor MCP Cloudflare R2 & Workers AI (Hub Privado)", "Servidor MCP homologado em Python (mcp_cloudflare.py) com ferramentas completas de upload assíncrono para R2, geração de Presigned URLs, inferência em LLaMA 3.3 70B e DeepSeek R1."),
        ("The 1,024 Context Matrix (github.com/kreftamarcio/prompt-engineering-corpus)", "Matriz aberta contendo 1.024 padrões formais para calibração de modelos de linguagem, mitigação de drift epistêmico e asserções determinísticas de agentes."),
        ("Sovereign AI Hub (Monorepo de Alta Performance em Python)", "Hub analítico monitorando 157 repositórios em tempo real via DuckDB e Parquet, integrando 19 PoCs de alta performance (msgspec, faster-fifo, pysimdjson, lance) com 100% de aprovação técnica.")
    ]
    for title, desc in projects:
        story.append(Paragraph(f"• <b>{title}:</b> {desc}", styles["DossierBullet"]))
    story.append(HRFlowable(width="100%", thickness=0.5, color=colors.HexColor("#e2e8f0"), spaceBefore=2.5, spaceAfter=2.5))

    story.append(Paragraph("Reconhecimentos Oficiais & Acessibilidade Legal", styles["DossierSection"]))
    story.append(Paragraph("• <b>GitHub Developer Program Member:</b> Honraria máxima <b>Pull Shark Gold (Tier 4 / x4)</b>, Galaxy Brain, Pair Extraordinaire e Quickdraw.", styles["DossierBullet"]))
    story.append(Paragraph("• <b>Adaptações Razoáveis Laborais (Laudo Médico Clínica Vitalvida 30/10/2026 - Dra. Alícia):</b> Modelo 100% Remoto, comunicação de rotina prioritariamente assíncrona/escrita (Git/Slack/Tickets) e tarefas orientadas a metas técnicas claras.", styles["DossierBullet"]))
    story.append(Paragraph("• <b>Metodologia Neurodivergente de Alto Desempenho:</b> Aplicação do hiperfoco do TDAH em resolução aprofundada de desafios algorítmicos complexos e desenvolvimento de software com precisão cirúrgica.", styles["DossierBullet"]))

    doc.build(story)
    print(f"✓ Currículo de 2 Páginas gerado com sucesso: {output_path}")

def main():
    print("=" * 70)
    print("🚀 COMPILANDO CURRÍCULO COM MCP SERVERS, CLOUDFLARE R2 & SALESFORCE DEVOPS")
    print("=" * 70)

    # 1. Gerar Currículo Master de 2 Páginas
    resume_2p = CURRICULOS_DIR / "01_CURRICULO_MARCIO_KREFTA_PCD_2_PAGINAS.pdf"
    build_2page_resume_pdf(resume_2p)

    # Copiar para a Área de Trabalho como arquivo principal
    desktop_resume = DESKTOP / "CURRICULO_MARCIO_KREFTA_PCD.pdf"
    subprocess.run(["cp", "-f", str(resume_2p), str(desktop_resume)], check=True)

    # 2. Laudo Oficial HD de 2 Páginas
    laudo_2p = CURRICULOS_DIR / "03_LAUDO_MEDICO_OFICIAL_PCD_2_PAGINAS.pdf"
    desktop_laudo = DESKTOP / "LAUDO_MEDICO_OFICIAL_MARCIO_KREFTA_PCD.pdf"
    subprocess.run(["cp", "-f", str(laudo_2p), str(desktop_laudo)], check=True)

    # 3. Dossiê Único Consolidado (Currículo 2 Págs + Laudo 2 Págs = 4 Páginas)
    dossie_4p = CURRICULOS_DIR / "08_DOSSIE_UNICO_CURRICULO_E_LAUDO.pdf"
    subprocess.run(["pdfunite", str(resume_2p), str(laudo_2p), str(dossie_4p)], check=True)

    print("\n✅ CURRÍCULO COM MCP SERVERS & CLOUDFLARE R2 COMPILADO COM SUCESSO!")

if __name__ == "__main__":
    main()
