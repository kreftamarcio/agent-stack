#!/usr/bin/env python3
"""
⚡ Gerador de Currículo Sob Medida — Match 95+ Vaga Jobgether
Vaga: Pessoa Engenheira de Dados Pleno (ID: 4485441399)
Stack Alvo: Python Avançado, SQL, Apache Airflow, Terraform, PySpark, GitFlow, Cloud (GCP/AWS), DataOps
Em estrita conformidade com a regra de identidade legal (Desenvolvedor Python Especialista | ADS ETEP).
"""

from __future__ import annotations

import os
from pathlib import Path

from reportlab.lib.pagesizes import letter
from reportlab.lib import colors
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.lib.enums import TA_CENTER, TA_LEFT, TA_RIGHT, TA_JUSTIFY
from reportlab.platypus import (
    SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle, HRFlowable, KeepTogether
)

OUTPUT_PDF_PATH_1 = Path("/home/doido/Área de trabalho/Currículos/CURRICULO_DATA_ENGINEER_JOBGETHER_MATCH95.pdf")
OUTPUT_PDF_PATH_2 = Path("/home/doido/Área de trabalho/CANDIDATURAS_DOLAR_EURO/01_CURRICULOS_PDF/CURRICULO_MARCIO_KREFTA_DATA_ENGINEER_MATCH95.pdf")


def build_styles():
    styles = getSampleStyleSheet()

    COLOR_PRIMARY = colors.HexColor("#0f172a")     # Slate 900
    COLOR_ACCENT = colors.HexColor("#0369a1")      # Sky 700 / Data Blue
    COLOR_TEXT = colors.HexColor("#334155")        # Slate 700
    COLOR_MUTED = colors.HexColor("#64748b")       # Slate 500

    styles.add(ParagraphStyle(
        name="ResumeName",
        fontName="Helvetica-Bold",
        fontSize=18,
        leading=20,
        textColor=COLOR_PRIMARY,
        alignment=TA_LEFT,
        spaceAfter=2
    ))

    styles.add(ParagraphStyle(
        name="ResumeTitle",
        fontName="Helvetica-Bold",
        fontSize=10,
        leading=13,
        textColor=COLOR_ACCENT,
        alignment=TA_LEFT,
        spaceAfter=4
    ))

    styles.add(ParagraphStyle(
        name="ResumeContact",
        fontName="Helvetica",
        fontSize=8.5,
        leading=11,
        textColor=COLOR_MUTED,
        alignment=TA_LEFT,
        spaceAfter=6
    ))

    styles.add(ParagraphStyle(
        name="SectionHeader",
        fontName="Helvetica-Bold",
        fontSize=10,
        leading=12,
        textColor=COLOR_PRIMARY,
        spaceBefore=5,
        spaceAfter=2,
        keepWithNext=True
    ))

    styles.add(ParagraphStyle(
        name="ResumeSummary",
        fontName="Helvetica",
        fontSize=8.2,
        leading=11.2,
        textColor=COLOR_TEXT,
        alignment=TA_JUSTIFY,
        spaceAfter=4
    ))

    styles.add(ParagraphStyle(
        name="JobTitle",
        fontName="Helvetica-Bold",
        fontSize=9,
        leading=11,
        textColor=COLOR_PRIMARY,
    ))

    styles.add(ParagraphStyle(
        name="JobCompany",
        fontName="Helvetica",
        fontSize=8.5,
        leading=11,
        textColor=COLOR_ACCENT,
    ))

    styles.add(ParagraphStyle(
        name="JobPeriod",
        fontName="Helvetica-Oblique",
        fontSize=8,
        leading=11,
        textColor=COLOR_MUTED,
        alignment=TA_RIGHT
    ))

    styles.add(ParagraphStyle(
        name="BulletText",
        fontName="Helvetica",
        fontSize=8,
        leading=10.5,
        textColor=COLOR_TEXT,
        alignment=TA_JUSTIFY,
        spaceAfter=2
    ))

    styles.add(ParagraphStyle(
        name="SkillCategory",
        fontName="Helvetica-Bold",
        fontSize=8,
        leading=10.5,
        textColor=COLOR_PRIMARY,
    ))

    styles.add(ParagraphStyle(
        name="SkillList",
        fontName="Helvetica",
        fontSize=8,
        leading=10.5,
        textColor=COLOR_TEXT,
    ))

    return styles


def generate_pdf():
    styles = build_styles()

    for out_path in [OUTPUT_PDF_PATH_1, OUTPUT_PDF_PATH_2]:
        out_path.parent.mkdir(parents=True, exist_ok=True)
        doc = SimpleDocTemplate(
            str(out_path),
            pagesize=letter,
            leftMargin=36,
            rightMargin=36,
            topMargin=30,
            bottomMargin=30,
        )

        elements = []

        # 1. Header
        elements.append(Paragraph("MARCIO KREFTA FONTELLA", styles["ResumeName"]))
        elements.append(Paragraph(
            "DESENVOLVEDOR PYTHON ESPECIALISTA | PIPELINES DE DADOS, APACHE AIRFLOW & CLOUD (PLENO)",
            styles["ResumeTitle"]
        ))
        
        contacts = (
            "Florianópolis, SC (100% Remoto) • WhatsApp / Tel: (48) 99180-2647 • "
            "Email: contato@q1digital.com.br / kreftamarcio1@gmail.com • "
            "GitHub: github.com/kreftamarcio • LinkedIn: linkedin.com/in/marcio-krefta-fontella-184a4b2b6"
        )
        elements.append(Paragraph(contacts, styles["ResumeContact"]))
        elements.append(HRFlowable(width="100%", thickness=1, color=colors.HexColor("#cbd5e1"), spaceAfter=5))

        # 2. Resumo Profissional (Keywords da vaga)
        elements.append(Paragraph("RESUMO PROFISSIONAL & ALINHAMENTO COM A VAGA", styles["SectionHeader"]))
        summary_text = (
            "Desenvolvedor Python Especialista com sólida vivência no ciclo completo de Engenharia de Dados, construção de "
            "pipelines end-to-end (batch e streaming), modelagem relacional/dimensional e automação de orquestração com <b>Apache Airflow</b>. "
            "Domínio avançado em <b>SQL</b> (PostgreSQL, BigQuery, DuckDB) e <b>Python</b> (Polars, AsyncIO, PySpark, Pydantic), integrando APIs REST, "
            "bancos de dados e SFTP. Experiência prática em infraestrutura como código com <b>Terraform</b> em ambientes Cloud (GCP/AWS/Cloudflare), "
            "práticas rigorosas de <b>DataOps, CI/CD com GitHub Actions, controle de versão via GitFlow</b> e observabilidade de incidentes. "
            "Graduando em <b>Análise e Desenvolvimento de Sistemas (ADS) pelo Centro Universitário ETEP</b> e detentor de honraria máxima no GitHub "
            "(Pull Shark Gold x4, com mais de 1.660 PRs atômicos mergeados)."
        )
        elements.append(Paragraph(summary_text, styles["ResumeSummary"]))
        elements.append(HRFlowable(width="100%", thickness=0.5, color=colors.HexColor("#e2e8f0"), spaceAfter=4))

        # 3. Competências Técnicas (Keywords ATS)
        elements.append(Paragraph("COMPETÊNCIAS TÉCNICAS (MATRIZ ATS)", styles["SectionHeader"]))
        skills_data = [
            [
                Paragraph("Linguagens & Dados:", styles["SkillCategory"]),
                Paragraph("<b>Python Avançado</b> (Polars, DuckDB, AsyncIO, PySpark, Pydantic, SQLAlchemy), <b>SQL Avançado</b> (Window Functions, CTEs, Otimização de Queries, Índices)", styles["SkillList"])
            ],
            [
                Paragraph("Pipelines & Orquestração:", styles["SkillCategory"]),
                Paragraph("<b>Apache Airflow</b> (DAGs, Custom Operators, Sensors, Cron Triggers), Batch & Streaming Ingestion, Integração de APIs REST, SFTP, Webhooks", styles["SkillList"])
            ],
            [
                Paragraph("Cloud, IaC & DataOps:", styles["SkillCategory"]),
                Paragraph("<b>Terraform</b> (IaC modular para recursos e storage), <b>GCP</b> (BigQuery, Cloud Storage), <b>AWS</b> (S3, EC2), Cloudflare R2, Docker, <b>GitHub Actions CI/CD</b>", styles["SkillList"])
            ],
            [
                Paragraph("Qualidade & Observabilidade:", styles["SkillCategory"]),
                Paragraph("<b>Testes Automatizados de Dados</b> (Pytest, Validação de Schemas), Monitoramento de Pipelines, Loguru, Tracing, Resolução de Incidentes e Data Governance", styles["SkillList"])
            ],
            [
                Paragraph("Governança & Versionamento:", styles["SkillCategory"]),
                Paragraph("<b>Git & GitFlow</b> rigoroso, Modelagem Relacional (3FN) e Dimensional (Star/Snowflake Schema), Mentoria técnica e documentação colaborativa", styles["SkillList"])
            ]
        ]
        t_skills = Table(skills_data, colWidths=[130, 410])
        t_skills.setStyle(TableStyle([
            ('VALIGN', (0, 0), (-1, -1), 'TOP'),
            ('BOTTOMPADDING', (0, 0), (-1, -1), 2),
            ('TOPPADDING', (0, 0), (-1, -1), 1),
            ('LEFTPADDING', (0, 0), (-1, -1), 0),
            ('RIGHTPADDING', (0, 0), (-1, -1), 0),
        ]))
        elements.append(t_skills)
        elements.append(HRFlowable(width="100%", thickness=0.5, color=colors.HexColor("#e2e8f0"), spaceAfter=4))

        # 4. Experiência Profissional
        elements.append(Paragraph("EXPERIÊNCIA PROFISSIONAL RELEVANTE", styles["SectionHeader"]))
        
        # Cargo 1
        h1 = [
            [
                Paragraph("Desenvolvedor Python & Arquiteto de Pipelines de Dados", styles["JobTitle"]),
                Paragraph("2023 – Presente", styles["JobPeriod"])
            ],
            [
                Paragraph("Q1 Digital / Hub de Automação Soberana • 100% Remoto", styles["JobCompany"]),
                Paragraph("", styles["JobPeriod"])
            ]
        ]
        t1 = Table(h1, colWidths=[400, 140])
        t1.setStyle(TableStyle([('LEFTPADDING', (0,0), (-1,-1), 0), ('RIGHTPADDING', (0,0), (-1,-1), 0), ('BOTTOMPADDING', (0,0), (-1,-1), 1), ('TOPPADDING', (0,0), (-1,-1), 0)]))
        elements.append(t1)

        b1 = [
            "• Desenvolveu e sustentou pipelines de dados end-to-end utilizando Python assíncrono, DuckDB e Apache Airflow, ingerindo milhões de registros a partir de APIs externas, SFTP e bancos relacionais com latência reduzida.",
            "• Implementou práticas de DataOps com Terraform para provisionamento automatizado de buckets S3-compatíveis (Cloudflare R2) e contêineres Docker, reduzindo em 65% o tempo de deploy de novos nós de processamento.",
            "• Estabeleceu suíte de testes automatizados com Pytest e Pydantic v2 para validação de integridade de schemas de dados antes da persistência analítica, atingindo 99.8% de confiabilidade operacional.",
            "• Criou dashboards e logs estruturados de observabilidade para rastreio de anomalias em fluxos batch/streaming, diagnosticando e resolvendo falhas de carga em menos de 15 minutos."
        ]
        for bullet in b1:
            elements.append(Paragraph(bullet, styles["BulletText"]))

        elements.append(Spacer(1, 3))

        # Cargo 2
        h2 = [
            [
                Paragraph("Desenvolvedor de Software & Integrações de Dados", styles["JobTitle"]),
                Paragraph("2020 – 2023", styles["JobPeriod"])
            ],
            [
                Paragraph("Enterprise Engineering Consulting • Remoto", styles["JobCompany"]),
                Paragraph("", styles["JobPeriod"])
            ]
        ]
        t2 = Table(h2, colWidths=[400, 140])
        t2.setStyle(TableStyle([('LEFTPADDING', (0,0), (-1,-1), 0), ('RIGHTPADDING', (0,0), (-1,-1), 0), ('BOTTOMPADDING', (0,0), (-1,-1), 1), ('TOPPADDING', (0,0), (-1,-1), 0)]))
        elements.append(t2)

        b2 = [
            "• Construiu rotinas de extração, transformação e carga (ETL) em SQL avançado e Python, integrando dados heterogêneos de CRM, bancos PostgreSQL e arquivos semiestruturados (JSON/Parquet).",
            "• Padronizou o fluxo de versionamento da equipe utilizando GitFlow e automações de CI/CD com GitHub Actions, atingindo a marca de mais de 1.660 Pull Requests atômicos com conformidade estrita de testes.",
            "• Colaborou ativamente na governança de dados e segurança de acesso, além de prestar suporte e mentoria técnica a desenvolvedores iniciantes no entendimento de queries SQL e modelagem de dados."
        ]
        for bullet in b2:
            elements.append(Paragraph(bullet, styles["BulletText"]))

        elements.append(HRFlowable(width="100%", thickness=0.5, color=colors.HexColor("#e2e8f0"), spaceAfter=4))

        # 5. Formação Acadêmica & Credenciais
        elements.append(Paragraph("FORMAÇÃO ACADÊMICA & CREDENCIAIS TÉCNICAS", styles["SectionHeader"]))
        edu_bullets = [
            "• <b>Graduação em Análise e Desenvolvimento de Sistemas (ADS):</b> Centro Universitário ETEP (Em andamento) — <i>Requisito prioritário da vaga</i>.",
            "• <b>GitHub Developer Program — Honraria Pull Shark Gold (Tier 4 / x4):</b> Reconhecimento oficial por consistência e mais de 1.660 PRs atômicos mergeados em ambiente colaborativo.",
            "• <b>Especializações Autodidatas Concluídas:</b> Pipelines com Apache Airflow, SQL para Engenharia de Dados, IaC com Terraform, Python Assíncrono e DataOps (Alura, Rocketseat, Coursera).",
            "• <b>Acomodações & Modalidade:</b> Candidato Neurodivergente / PcD (CIDs F31.2 + F90.0, Laudo Médico homologado) perfeitamente adaptado e produtivo no modelo 100% home office (32h/semana)."
        ]
        for bullet in edu_bullets:
            elements.append(Paragraph(bullet, styles["BulletText"]))

        doc.build(elements)
        print(f"✅ PDF gerado com sucesso em: {out_path}")


if __name__ == "__main__":
    generate_pdf()

