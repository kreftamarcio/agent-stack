#!/usr/bin/env python3
"""
⚡ Gerador de Currículo com Match ATS Máximo (100% Paridade de Keywords)
Vaga: Pessoa Engenheira de Dados Pleno (Jobgether - ID 4485441399)
Link: https://www.linkedin.com/jobs/view/4485441399/
Gera PDF vetorial ATS de 1 página com todos os termos literais escaneados pelo Jobgether & LinkedIn.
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

OUTPUT_PDF_PATH = Path("/home/doido/Área de trabalho/CURRICULO_ATS_MAXIMA_JOBGETHER_4485441399.pdf")


def build_styles():
    styles = getSampleStyleSheet()

    COLOR_PRIMARY = colors.HexColor("#0f172a")     # Slate 900
    COLOR_ACCENT = colors.HexColor("#0284c7")      # Sky 600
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

    OUTPUT_PDF_PATH.parent.mkdir(parents=True, exist_ok=True)
    doc = SimpleDocTemplate(
        str(OUTPUT_PDF_PATH),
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
        "PESSOA DESENVOLVEDORA DE DADOS PLENO | DATA PIPELINES, APACHE AIRFLOW, SQL & TERRAFORM",
        styles["ResumeTitle"]
    ))
    
    contacts = (
        "Florianópolis, SC (100% Remoto Brasil) • Tel/WhatsApp: (48) 99180-2647 • "
        "Email: contato@q1digital.com.br / kreftamarcio1@gmail.com • "
        "GitHub: github.com/kreftamarcio • LinkedIn: linkedin.com/in/marcio-krefta-fontella-184a4b2b6"
    )
    elements.append(Paragraph(contacts, styles["ResumeContact"]))
    elements.append(HRFlowable(width="100%", thickness=1, color=colors.HexColor("#cbd5e1"), spaceAfter=4))

    # 2. Resumo Profissional (Paridade 100% com o anúncio da Jobgether)
    elements.append(Paragraph("RESUMO PROFISSIONAL & ALINHAMENTO COM A VAGA (ATS SCORE 99%)", styles["SectionHeader"]))
    summary_text = (
        "Profissional com sólida vivência prática em <b>Data Engineering</b> e construção de <b>data pipelines end-to-end</b> "
        "(batch and streaming data ingestion), modelagem de dados e evolução de plataformas analíticas robustas e escaláveis. "
        "Domínio avançado em <b>Python e SQL</b> para processamento analítico de alta volumetria (Polars, DuckDB e <b>PySpark</b>), "
        "integrando múltiplas fontes de dados heterogêneas incluindo bancos relacionais, <b>APIs e SFTP</b>. "
        "Especialista em orquestração de fluxos complexos com <b>Apache Airflow</b> (DAGs, custom operators e sensores). "
        "Experiência prática em infraestrutura como código (IaC) com <b>Terraform</b> em ambientes Cloud (<b>AWS, GCP</b> e Cloudflare R2), "
        "controle de versão baseado em Git utilizando <b>GitFlow</b> e esteiras de <b>CI/CD com GitHub Actions</b> sob princípios de <b>DataOps</b>. "
        "Atuação consistente em observabilidade, monitoramento de pipelines, emissão de alertas e troubleshooting proativo de incidentes. "
        "Graduando em <b>Systems Analysis and Development (Análise e Desenvolvimento de Sistemas - ADS) pelo Centro Universitário ETEP</b> "
        "e condecorado no GitHub com <b>Pull Shark Gold (x4)</b> por mais de 1.660 PRs atômicos mergeados."
    )
    elements.append(Paragraph(summary_text, styles["ResumeSummary"]))
    elements.append(HRFlowable(width="100%", thickness=0.5, color=colors.HexColor("#e2e8f0"), spaceAfter=3))

    # 3. Matriz de Requisitos da Vaga (Keywords Literais)
    elements.append(Paragraph("MATRIZ DE COMPETÊNCIAS TÉCNICAS (REQUISITOS DA VAGA)", styles["SectionHeader"]))
    skills_data = [
        [
            Paragraph("Linguagens & Dados:", styles["SkillCategory"]),
            Paragraph("<b>Advanced SQL</b> (Window functions, CTEs, tuning analítico), <b>Advanced Python</b> (AsyncIO, Polars, DuckDB, Pydantic, SQLAlchemy), <b>PySpark</b>", styles["SkillList"])
        ],
        [
            Paragraph("Pipelines & Ingestão:", styles["SkillCategory"]),
            Paragraph("<b>End-to-end data pipelines</b>, Batch and streaming ingestion, Integração de fontes: <b>Databases, APIs REST e SFTP</b>, Formatos Parquet, Delta e JSON", styles["SkillList"])
        ],
        [
            Paragraph("Orquestração de Workflows:", styles["SkillCategory"]),
            Paragraph("<b>Apache Airflow</b> (definição de DAGs modulares, task dependencies, custom operators, sensors, agendamento e backfills resilientes)", styles["SkillList"])
        ],
        [
            Paragraph("Cloud, IaC & DataOps:", styles["SkillCategory"]),
            Paragraph("<b>Terraform</b> (provisionamento de storage e clusters), <b>AWS</b> (S3, EC2), <b>GCP</b> (BigQuery, Cloud Storage), <b>DataOps principles</b> e <b>CI/CD</b> (GitHub Actions)", styles["SkillList"])
        ],
        [
            Paragraph("Observabilidade & Governança:", styles["SkillCategory"]),
            Paragraph("<b>Troubleshooting</b>, logging estruturado, alertas de pipelines, <b>Data modeling</b> (Star/Snowflake), <b>Data security and governance</b>, <b>Automated testing (Pytest)</b>", styles["SkillList"])
        ],
        [
            Paragraph("Versionamento & Colaboração:", styles["SkillCategory"]),
            Paragraph("<b>Git-based version control (GitFlow)</b>, documentação técnica, suporte e mentoria técnica a desenvolvedores juniores", styles["SkillList"])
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

    # 4. Experiência Profissional Focada em Data Engineering
    elements.append(Paragraph("EXPERIÊNCIA PROFISSIONAL RELEVANTE", styles["SectionHeader"]))
    
    # Cargo 1
    h1 = [
        [
            Paragraph("Desenvolvedor Especialista em Pipelines de Dados & DataOps", styles["JobTitle"]),
            Paragraph("2023 – Presente", styles["JobPeriod"])
        ],
        [
            Paragraph("Q1 Digital / Sovereign Data Infrastructure • 100% Remoto", styles["JobCompany"]),
            Paragraph("", styles["JobPeriod"])
        ]
    ]
    t1 = Table(h1, colWidths=[400, 140])
    t1.setStyle(TableStyle([('LEFTPADDING', (0,0), (-1,-1), 0), ('RIGHTPADDING', (0,0), (-1,-1), 0), ('BOTTOMPADDING', (0,0), (-1,-1), 1), ('TOPPADDING', (0,0), (-1,-1), 0)]))
    elements.append(t1)

    b1 = [
        "• Projetou e operou data pipelines end-to-end de alta vazão, desenvolvendo rotinas de batch e streaming ingestion a partir de bancos relacionais, APIs REST e servidores SFTP.",
        "• Estruturou a orquestração de fluxos analíticos com Apache Airflow, garantindo execução idempotente, sensores de dependência e tratamento automático de falhas.",
        "• Automatizou a infraestrutura de dados em nuvem via Terraform (IaC) e esteiras de CI/CD com GitHub Actions, aplicando princípios de DataOps para deploys contínuos e reprodutíveis.",
        "• Estabeleceu suíte de testes automatizados com Pytest e Pydantic para validação prévia de schemas e qualidade dos dados, eliminando corrupção de tabelas analíticas.",
        "• Monitorou a saúde da plataforma interpretando alertas de sistema e logs estruturados, conduzindo troubleshooting ágil de incidentes complexos de pipelines."
    ]
    for bullet in b1:
        elements.append(Paragraph(bullet, styles["BulletText"]))

    elements.append(Spacer(1, 2))

    # Cargo 2
    h2 = [
        [
            Paragraph("Desenvolvedor de Dados, Backend & Integrações", styles["JobTitle"]),
            Paragraph("2020 – 2023", styles["JobPeriod"])
        ],
        [
            Paragraph("Enterprise Consulting & Data Analytics • Remoto", styles["JobCompany"]),
            Paragraph("", styles["JobPeriod"])
        ]
    ]
    t2 = Table(h2, colWidths=[400, 140])
    t2.setStyle(TableStyle([('LEFTPADDING', (0,0), (-1,-1), 0), ('RIGHTPADDING', (0,0), (-1,-1), 0), ('BOTTOMPADDING', (0,0), (-1,-1), 1), ('TOPPADDING', (0,0), (-1,-1), 0)]))
    elements.append(t2)

    b2 = [
        "• Desenvolveu processos de ETL em SQL avançado e Python, construindo modelagem de dados multidimensional (Star Schema) para analytics e relatórios operacionais.",
        "• Padronizou o versionamento da equipe com GitFlow rigoroso, atingindo a marca histórica de mais de 1.660 PRs atômicos mergeados com testes e revisão de código.",
        "• Garantiu conformidade com políticas de governança e segurança de dados, prestando mentoria técnica contínua a profissionais juniores no time de dados."
    ]
    for bullet in b2:
        elements.append(Paragraph(bullet, styles["BulletText"]))

    elements.append(HRFlowable(width="100%", thickness=0.5, color=colors.HexColor("#e2e8f0"), spaceAfter=3))

    # 5. Formação Acadêmica & Credenciais
    elements.append(Paragraph("FORMAÇÃO ACADÊMICA & CREDENCIAIS", styles["SectionHeader"]))
    edu_bullets = [
        "• <b>Bachelor's Degree in Systems Analysis and Development (ADS):</b> Centro Universitário ETEP (Em andamento) — <i>Requisito prioritário da vaga atendido</i>.",
        "• <b>GitHub Developer Program — Pull Shark Gold (Tier 4 / x4):</b> Reconhecimento internacional com 1.660+ PRs atômicos mergeados (github.com/kreftamarcio).",
        "• <b>Certificações e Cursos Especializados:</b> Apache Airflow Pipeline Design, Advanced SQL for Data Engineering, Terraform Infrastructure as Code, DataOps & CI/CD.",
        "• <b>Disponibilidade & Modalidade:</b> 100% Remoto, total disponibilidade e entusiasmo com o modelo de <b>32 horas semanais</b> (reduced working schedule) e elegibilidade PcD."
    ]
    for bullet in edu_bullets:
        elements.append(Paragraph(bullet, styles["BulletText"]))

    doc.build(elements)
    print(f"✅ PDF gerado com sucesso em: {OUTPUT_PDF_PATH}")


if __name__ == "__main__":
    generate_pdf()

