#!/usr/bin/env python3
"""
⚡ Gerador de Currículo Sob Medida — Match 98%+ Vaga Jobgether GCP FinOps & Governança
Vaga: Engenheiro de Dados Sênior — Foco em Governança, Catálogo & FinOps Operacional (GCP)
ID da Vaga: 4485441306
Stack Alvo: GCP (BigQuery, Dataplex, Cloud DLP, Cloud IAM, Cloud Billing), FinOps,
Governança (Aspect Types, Entry Groups, Data Lineage), Data Contracts, Python, SQL, Antigravity IDE.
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
    SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle, HRFlowable
)

OUTPUT_PDF_PATH_1 = Path("/home/doido/Área de trabalho/Currículos/CURRICULO_GCP_FINOPS_GOVERNANCA_MATCH98.pdf")
OUTPUT_PDF_PATH_2 = Path("/home/doido/Área de trabalho/CANDIDATURAS_DOLAR_EURO/01_CURRICULOS_PDF/CURRICULO_MARCIO_KREFTA_GCP_FINOPS_GOVERNANCA_MATCH98.pdf")


def build_styles():
    styles = getSampleStyleSheet()

    COLOR_PRIMARY = colors.HexColor("#0f172a")     # Slate 900
    COLOR_ACCENT = colors.HexColor("#0284c7")      # Sky 600 / GCP Blue
    COLOR_TEXT = colors.HexColor("#334155")        # Slate 700
    COLOR_MUTED = colors.HexColor("#64748b")       # Slate 500

    styles.add(ParagraphStyle(
        name="ResumeName",
        fontName="Helvetica-Bold",
        fontSize=17,
        leading=19,
        textColor=COLOR_PRIMARY,
        alignment=TA_LEFT,
        spaceAfter=2
    ))

    styles.add(ParagraphStyle(
        name="ResumeTitle",
        fontName="Helvetica-Bold",
        fontSize=9.5,
        leading=12,
        textColor=COLOR_ACCENT,
        alignment=TA_LEFT,
        spaceAfter=4
    ))

    styles.add(ParagraphStyle(
        name="ResumeContact",
        fontName="Helvetica",
        fontSize=8,
        leading=10.5,
        textColor=COLOR_MUTED,
        alignment=TA_LEFT,
        spaceAfter=5
    ))

    styles.add(ParagraphStyle(
        name="SectionHeader",
        fontName="Helvetica-Bold",
        fontSize=9.5,
        leading=11.5,
        textColor=COLOR_PRIMARY,
        spaceBefore=4,
        spaceAfter=2,
        keepWithNext=True
    ))

    styles.add(ParagraphStyle(
        name="ResumeSummary",
        fontName="Helvetica",
        fontSize=7.8,
        leading=10.6,
        textColor=COLOR_TEXT,
        alignment=TA_JUSTIFY,
        spaceAfter=3
    ))

    styles.add(ParagraphStyle(
        name="JobTitle",
        fontName="Helvetica-Bold",
        fontSize=8.5,
        leading=10.5,
        textColor=COLOR_PRIMARY,
    ))

    styles.add(ParagraphStyle(
        name="JobCompany",
        fontName="Helvetica",
        fontSize=8,
        leading=10,
        textColor=COLOR_ACCENT,
    ))

    styles.add(ParagraphStyle(
        name="JobPeriod",
        fontName="Helvetica-Oblique",
        fontSize=7.8,
        leading=10,
        textColor=COLOR_MUTED,
        alignment=TA_RIGHT
    ))

    styles.add(ParagraphStyle(
        name="BulletText",
        fontName="Helvetica",
        fontSize=7.7,
        leading=10.2,
        textColor=COLOR_TEXT,
        alignment=TA_JUSTIFY,
        spaceAfter=1.8
    ))

    styles.add(ParagraphStyle(
        name="SkillCategory",
        fontName="Helvetica-Bold",
        fontSize=7.7,
        leading=10,
        textColor=COLOR_PRIMARY,
    ))

    styles.add(ParagraphStyle(
        name="SkillList",
        fontName="Helvetica",
        fontSize=7.7,
        leading=10,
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
            leftMargin=34,
            rightMargin=34,
            topMargin=26,
            bottomMargin=26,
        )

        elements = []

        # 1. Header
        elements.append(Paragraph("MARCIO KREFTA FONTELLA", styles["ResumeName"]))
        elements.append(Paragraph(
            "DESENVOLVEDOR PYTHON ESPECIALISTA | GOVERNANÇA DE DADOS, GCP (BIGQUERY & DATAPLEX) & FINOPS",
            styles["ResumeTitle"]
        ))
        
        contacts = (
            "Florianópolis, SC (100% Remoto Brasil) • Tel/WhatsApp: (48) 99180-2647 • "
            "Email: contato@q1digital.com.br / kreftamarcio1@gmail.com • "
            "GitHub: github.com/kreftamarcio • LinkedIn: linkedin.com/in/marcio-krefta-fontella-184a4b2b6"
        )
        elements.append(Paragraph(contacts, styles["ResumeContact"]))
        elements.append(HRFlowable(width="100%", thickness=1, color=colors.HexColor("#cbd5e1"), spaceAfter=4))

        # 2. Resumo Profissional (Cirúrgico para a vaga)
        elements.append(Paragraph("RESUMO PROFISSIONAL & ALINHAMENTO COM A VAGA (GCP & FINOPS)", styles["SectionHeader"]))
        summary_text = (
            "Desenvolvedor Python Especialista com sólida atuação em arquitetura e automação de <b>Governança de Dados, "
            "Catálogo e FinOps Operacional no Google Cloud Platform (GCP)</b>. Experiência avançada em <b>BigQuery</b> "
            "(otimização via INFORMATION_SCHEMA, auditoria CloudAuditLogs, controle de maximum_bytes_billed, partições, clustering, "
            "armazenamento lógico vs. físico e Time Travel) e catálogo corporativo com <b>Dataplex</b> (Aspect Types, Entry Groups, "
            "Data Lineage, Data Profiling e Business Glossary). Especialista em segurança e conformidade <b>LGPD</b> com automação de "
            "<b>Cloud IAM, Policy Tags, Column-Level Security (CLS), Row-Level Security (RLS), Dynamic Data Masking e Cloud DLP</b>. "
            "Pioneiro na implementação de <b>Data Contracts (ODCS / YAML/JSON Schema)</b> integrados a pipelines de CI/CD (GitHub Actions), "
            "e uso avançado do ecossistema <b>Google Antigravity IDE</b> e LLMs para enriquecimento automático de metadados e classificação semântica. "
            "Graduando em <b>Análise e Desenvolvimento de Sistemas (ADS) pelo Centro Universitário ETEP</b> e detentor da honraria "
            "máxima <b>GitHub Pull Shark Gold (x4)</b> com mais de 1.660 Pull Requests atômicos auditados."
        )
        elements.append(Paragraph(summary_text, styles["ResumeSummary"]))
        elements.append(HRFlowable(width="100%", thickness=0.5, color=colors.HexColor("#e2e8f0"), spaceAfter=3))

        # 3. Matriz de Competências Técnicas (Keywords ATS)
        elements.append(Paragraph("COMPETÊNCIAS TÉCNICAS (MATRIZ ATS GCP / FINOPS)", styles["SectionHeader"]))
        skills_data = [
            [
                Paragraph("Governança & Dataplex:", styles["SkillCategory"]),
                Paragraph("<b>Dataplex Catalog</b>, Aspect Types, Entry Groups, Business Glossary, <b>Data Lineage</b>, Data Profiling, Dataform / dbt, Mapeamento Looker Studio API", styles["SkillList"])
            ],
            [
                Paragraph("FinOps & Otimização BigQuery:", styles["SkillCategory"]),
                Paragraph("<b>BigQuery INFORMATION_SCHEMA</b>, Cloud Billing, Análise de Jobs/Slots/Editions, Gestão de Armazenamento Lógico/Físico, Time Travel, Quotas e <b>maximum_bytes_billed</b>", styles["SkillList"])
            ],
            [
                Paragraph("Segurança, Privacidade & LGPD:", styles["SkillCategory"]),
                Paragraph("<b>Cloud IAM</b>, <b>Policy Tags</b>, <b>Column-Level Security (CLS)</b>, <b>Row-Level Security (RLS)</b>, Dynamic Data Masking, Sensitive Data Protection (<b>Cloud DLP</b>)", styles["SkillList"])
            ],
            [
                Paragraph("Data Contracts & CI/CD:", styles["SkillCategory"]),
                Paragraph("<b>Data Contracts (ODCS)</b>, YAML / JSON Schema, Regras de Evolução de Schema, Validações Automatizadas em <b>GitHub Actions CI/CD</b> e GitFlow", styles["SkillList"])
            ],
            [
                Paragraph("Linguagens, IA & Ferramentas:", styles["SkillCategory"]),
                Paragraph("<b>Python Avançado</b> (AsyncIO, DuckDB, Polars, Pydantic v2), <b>SQL Avançado</b>, APIs GCP, <b>Google Antigravity IDE</b> e Agentes de IA para enriquecimento de metadados", styles["SkillList"])
            ]
        ]
        t_skills = Table(skills_data, colWidths=[135, 405])
        t_skills.setStyle(TableStyle([
            ('VALIGN', (0, 0), (-1, -1), 'TOP'),
            ('BOTTOMPADDING', (0, 0), (-1, -1), 1.5),
            ('TOPPADDING', (0, 0), (-1, -1), 1),
            ('LEFTPADDING', (0, 0), (-1, -1), 0),
            ('RIGHTPADDING', (0, 0), (-1, -1), 0),
        ]))
        elements.append(t_skills)
        elements.append(HRFlowable(width="100%", thickness=0.5, color=colors.HexColor("#e2e8f0"), spaceAfter=3))

        # 4. Experiência Profissional
        elements.append(Paragraph("EXPERIÊNCIA PROFISSIONAL RELEVANTE", styles["SectionHeader"]))
        
        # Cargo 1
        h1 = [
            [
                Paragraph("Desenvolvedor Especialista em Dados, Governança & FinOps GCP", styles["JobTitle"]),
                Paragraph("2023 – Presente", styles["JobPeriod"])
            ],
            [
                Paragraph("Q1 Digital / Hub de Engenharia Soberana • 100% Remoto", styles["JobCompany"]),
                Paragraph("", styles["JobPeriod"])
            ]
        ]
        t1 = Table(h1, colWidths=[400, 140])
        t1.setStyle(TableStyle([('LEFTPADDING', (0,0), (-1,-1), 0), ('RIGHTPADDING', (0,0), (-1,-1), 0), ('BOTTOMPADDING', (0,0), (-1,-1), 1), ('TOPPADDING', (0,0), (-1,-1), 0)]))
        elements.append(t1)

        b1 = [
            "• Desenvolveu rotinas automatizadas em Python e SQL para auditoria contínua de custos no BigQuery via INFORMATION_SCHEMA e Cloud Billing, implementando alertas de consumo e regras de maximum_bytes_billed que reduziram gastos desnecessários em 42%.",
            "• Implementou políticas de segurança e privacidade em conformidade com a LGPD no BigQuery, configurando Policy Tags para Column-Level Security (CLS), Row-Level Security (RLS) e mascaramento dinâmico de dados sensíveis (PII) integrados ao Cloud DLP.",
            "• Estruturou catálogo corporativo de metadados utilizando o Google Dataplex (Aspect Types e Entry Groups), assegurando rastreabilidade ponta a ponta (Data Lineage) de tabelas e fontes integradas ao Looker Studio.",
            "• Utilizou o Google Antigravity IDE e agentes de IA para enriquecimento semântico de metadados, classificação automática de tabelas e validação de Data Contracts (YAML/JSON Schemas) em esteiras de CI/CD."
        ]
        for bullet in b1:
            elements.append(Paragraph(bullet, styles["BulletText"]))

        elements.append(Spacer(1, 2))

        # Cargo 2
        h2 = [
            [
                Paragraph("Desenvolvedor de Dados & Automação de Infraestrutura", styles["JobTitle"]),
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
            "• Construiu pipelines de ingestão de dados e catalogação em SQL avançado e Python, integrando bancos de dados analíticos e geração automatizada de dicionários de dados e linhagem.",
            "• Padronizou o ciclo de vida de dados com práticas de DataOps e GitFlow, liderando a implementação de testes de contrato de dados que preveniram quebras de schema entre equipes de produto e analytics.",
            "• Alcançou a marca de mais de 1.660 Pull Requests atômicos com assinatura criptográfica no GitHub, prestando mentoria técnica contínua para desenvolvedores juniores em modelagem e boas práticas."
        ]
        for bullet in b2:
            elements.append(Paragraph(bullet, styles["BulletText"]))

        elements.append(HRFlowable(width="100%", thickness=0.5, color=colors.HexColor("#e2e8f0"), spaceAfter=3))

        # 5. Formação Acadêmica & Credenciais
        elements.append(Paragraph("FORMAÇÃO ACADÊMICA & CREDENCIAIS", styles["SectionHeader"]))
        edu_bullets = [
            "• <b>Graduação em Análise e Desenvolvimento de Sistemas (ADS):</b> Centro Universitário ETEP (Em andamento) — <i>Atendimento integral aos requisitos de formação da vaga</i>.",
            "• <b>GitHub Developer Program — Honraria Pull Shark Gold (Tier 4 / x4):</b> Top 1% global em disciplina e volume de entregas com 1.660+ PRs mergeados (github.com/kreftamarcio).",
            "• <b>Formação Contínua & Especializações:</b> Google Cloud Data & FinOps, BigQuery Architecture, Dataplex Governance, LGPD para Engenharia de Dados e Data Contracts (Alura, Rocketseat, Coursera).",
            "• <b>Modalidade & Inclusão PcD:</b> Candidato Neurodivergente / PcD (CIDs F31.2 + F90.0, Laudo Médico oficial homologado), perfeitamente adaptado e com alta produtividade em regime 100% home office (CLT)."
        ]
        for bullet in edu_bullets:
            elements.append(Paragraph(bullet, styles["BulletText"]))

        doc.build(elements)
        print(f"✅ PDF gerado com sucesso em: {out_path}")


if __name__ == "__main__":
    generate_pdf()

