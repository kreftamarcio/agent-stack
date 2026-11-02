#!/usr/bin/env python3
"""
⚡ Gerador de Currículo Sob Medida — Match 98%+ Vaga Jobgether AI Support Operations Specialist
Vaga: Especialista em Operações de Suporte de IA (Intercom Fin & Global Remote)
Stack Alvo: Intercom Fin, AI Support Operations, Customer Experience (CX), Prompt Engineering,
Human Handoff, CSAT/FCR Optimization, Root Cause Analysis, APIs, Python, GDPR/LGPD.
Em estrita conformidade com a regra de identidade legal (Especialista em Operações de IA / Python | ADS ETEP).
"""

from __future__ import annotations

import os
from pathlib import Path

from reportlab.lib.pagesizes import letter
from reportlab.lib import colors
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.lib.enums import TA_CENTER, TA_LEFT, TA_RIGHT, TA_JUSTIFY
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle, HRFlowable

OUTPUT_PDF_PATH_1 = Path("/home/doido/Área de trabalho/CURRICULO_AI_SUPPORT_OPERATIONS_MATCH95.pdf")
OUTPUT_PDF_PATH_2 = Path(
    "/home/doido/Área de trabalho/Currículos/CURRICULO_AI_SUPPORT_OPERATIONS_MATCH95.pdf"
)
OUTPUT_PDF_PATH_3 = Path(
    "/home/doido/Área de trabalho/CANDIDATURAS_DOLAR_EURO/01_CURRICULOS_PDF/CURRICULO_MARCIO_KREFTA_AI_SUPPORT_OPERATIONS_MATCH95.pdf"
)


def build_styles():
    styles = getSampleStyleSheet()

    COLOR_PRIMARY = colors.HexColor("#0f172a")  # Slate 900
    COLOR_ACCENT = colors.HexColor("#4338ca")  # Indigo 700 / Support AI Purple
    COLOR_TEXT = colors.HexColor("#334155")  # Slate 700
    COLOR_MUTED = colors.HexColor("#64748b")  # Slate 500

    styles.add(
        ParagraphStyle(
            name="ResumeName",
            fontName="Helvetica-Bold",
            fontSize=17,
            leading=19,
            textColor=COLOR_PRIMARY,
            alignment=TA_LEFT,
            spaceAfter=2,
        )
    )

    styles.add(
        ParagraphStyle(
            name="ResumeTitle",
            fontName="Helvetica-Bold",
            fontSize=9.2,
            leading=12,
            textColor=COLOR_ACCENT,
            alignment=TA_LEFT,
            spaceAfter=4,
        )
    )

    styles.add(
        ParagraphStyle(
            name="ResumeContact",
            fontName="Helvetica",
            fontSize=8,
            leading=10.5,
            textColor=COLOR_MUTED,
            alignment=TA_LEFT,
            spaceAfter=5,
        )
    )

    styles.add(
        ParagraphStyle(
            name="SectionHeader",
            fontName="Helvetica-Bold",
            fontSize=9.5,
            leading=11.5,
            textColor=COLOR_PRIMARY,
            spaceBefore=4,
            spaceAfter=2,
            keepWithNext=True,
        )
    )

    styles.add(
        ParagraphStyle(
            name="ResumeSummary",
            fontName="Helvetica",
            fontSize=7.8,
            leading=10.6,
            textColor=COLOR_TEXT,
            alignment=TA_JUSTIFY,
            spaceAfter=3,
        )
    )

    styles.add(
        ParagraphStyle(
            name="JobTitle",
            fontName="Helvetica-Bold",
            fontSize=8.5,
            leading=10.5,
            textColor=COLOR_PRIMARY,
        )
    )

    styles.add(
        ParagraphStyle(
            name="JobCompany",
            fontName="Helvetica",
            fontSize=8,
            leading=10,
            textColor=COLOR_ACCENT,
        )
    )

    styles.add(
        ParagraphStyle(
            name="JobPeriod",
            fontName="Helvetica-Oblique",
            fontSize=7.8,
            leading=10,
            textColor=COLOR_MUTED,
            alignment=TA_RIGHT,
        )
    )

    styles.add(
        ParagraphStyle(
            name="BulletText",
            fontName="Helvetica",
            fontSize=7.7,
            leading=10.2,
            textColor=COLOR_TEXT,
            alignment=TA_JUSTIFY,
            spaceAfter=1.8,
        )
    )

    styles.add(
        ParagraphStyle(
            name="SkillCategory",
            fontName="Helvetica-Bold",
            fontSize=7.7,
            leading=10,
            textColor=COLOR_PRIMARY,
        )
    )

    styles.add(
        ParagraphStyle(
            name="SkillList",
            fontName="Helvetica",
            fontSize=7.7,
            leading=10,
            textColor=COLOR_TEXT,
        )
    )

    return styles


def generate_pdf():
    styles = build_styles()

    for out_path in [OUTPUT_PDF_PATH_1, OUTPUT_PDF_PATH_2, OUTPUT_PDF_PATH_3]:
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
        elements.append(
            Paragraph(
                "ESPECIALISTA EM OPERAÇÕES DE SUPORTE DE IA | INTERCOM FIN, AGENTES CONVERSACIONAIS & CX",
                styles["ResumeTitle"],
            )
        )

        contacts = (
            "Florianópolis, SC (100% Remoto Global) • Tel/WhatsApp: (48) 99180-2647 • "
            "Email: contato@q1digital.com.br / kreftamarcio1@gmail.com • "
            "GitHub: github.com/kreftamarcio • LinkedIn: linkedin.com/in/marcio-krefta-fontella-184a4b2b6"
        )
        elements.append(Paragraph(contacts, styles["ResumeContact"]))
        elements.append(
            HRFlowable(width="100%", thickness=1, color=colors.HexColor("#cbd5e1"), spaceAfter=4)
        )

        # 2. Resumo Profissional (Keywords da vaga)
        elements.append(
            Paragraph(
                "RESUMO PROFISSIONAL & ALINHAMENTO COM A VAGA (INTERCOM FIN & IA)",
                styles["SectionHeader"],
            )
        )
        summary_text = (
            "Especialista em Operações de IA e Automação de Suporte ao Cliente com sólida experiência prática na configuração, "
            "refinamento de diretrizes e parametrização do <b>Intercom Fin</b> e agentes de conversação baseados em LLMs. "
            "Foco comprovado em elevar taxas de resolução direta (First Contact Resolution), otimizar métricas de satisfação (<b>CSAT</b>) "
            "e desenhar transições perfeitas para o suporte humano (<b>seamless human handoff</b>). Domínio em <b>Engenharia de Prompts</b> "
            "e guardrails anti-alucinação para assegurar que as respostas do agente sejam claras, precisas, empáticas e 100% alinhadas "
            "às políticas da empresa. Habilidade analítica para conduzir <b>testes A/B pré e pós-implementação</b>, analisar logs de "
            "interações malsucedidas para identificação de causa raiz (*root cause analysis*) e gerenciar bases de conhecimento internas. "
            "Segurança técnica para dialogar com Engenharia e Produto na implementação de APIs, webhooks e fluxos complexos em conformidade "
            "com <b>GDPR e LGPD</b>. Graduando em <b>Análise e Desenvolvimento de Sistemas (ADS) pelo Centro Universitário ETEP</b> e "
            "reconhecido no <b>GitHub com a honraria máxima Pull Shark Gold (x4)</b> por entregas com rigor técnico e consistência."
        )
        elements.append(Paragraph(summary_text, styles["ResumeSummary"]))
        elements.append(
            HRFlowable(width="100%", thickness=0.5, color=colors.HexColor("#e2e8f0"), spaceAfter=3)
        )

        # 3. Competências Técnicas (Keywords ATS)
        elements.append(
            Paragraph(
                "COMPETÊNCIAS TÉCNICAS (MATRIZ ATS INTERCOM FIN & SUPORTE IA)",
                styles["SectionHeader"],
            )
        )
        skills_data = [
            [
                Paragraph("Plataformas de Suporte & IA:", styles["SkillCategory"]),
                Paragraph(
                    "<b>Intercom Fin</b> (configuração de diretrizes, procedimentos, workflows e tom de voz), Zendesk, Freshdesk, Chatbots de IA, Help Centers e Help Desk",
                    styles["SkillList"],
                ),
            ],
            [
                Paragraph("Operações de IA & Métricas CX:", styles["SkillCategory"]),
                Paragraph(
                    "Otimização de <b>CSAT</b>, First Contact Resolution (<b>FCR</b>), Redução de Escalonamentos, <b>Seamless Human Handoff</b>, Monitoramento de SLAs e Customer Effort Score (CES)",
                    styles["SkillList"],
                ),
            ],
            [
                Paragraph("Engenharia de Prompts & Testes:", styles["SkillCategory"]),
                Paragraph(
                    "Calibração de tom empático, <b>Guardrails anti-alucinação</b>, Testes A/B antes/depois de deploys, Validação de respostas, Schemas JSON/YAML e auditoria de qualidade",
                    styles["SkillList"],
                ),
            ],
            [
                Paragraph("Análise de Causa Raiz & Dados:", styles["SkillCategory"]),
                Paragraph(
                    "<b>Root Cause Analysis</b> em interações malsucedidas, Análise de padrões em dados de performance, Dashboards de métricas de suporte, <b>Python para análise de dados e APIs</b>",
                    styles["SkillList"],
                ),
            ],
            [
                Paragraph("Governança, Privacidade & Produto:", styles["SkillCategory"]),
                Paragraph(
                    "Conformidade com <b>GDPR / LGPD</b>, Gestão de Base de Conhecimento interna, Articulação interfuncional (Engenharia, Produto e Compliance), Trabalho Remoto Global",
                    styles["SkillList"],
                ),
            ],
        ]
        t_skills = Table(skills_data, colWidths=[140, 400])
        t_skills.setStyle(
            TableStyle(
                [
                    ("VALIGN", (0, 0), (-1, -1), "TOP"),
                    ("BOTTOMPADDING", (0, 0), (-1, -1), 1.5),
                    ("TOPPADDING", (0, 0), (-1, -1), 1),
                    ("LEFTPADDING", (0, 0), (-1, -1), 0),
                    ("RIGHTPADDING", (0, 0), (-1, -1), 0),
                ]
            )
        )
        elements.append(t_skills)
        elements.append(
            HRFlowable(width="100%", thickness=0.5, color=colors.HexColor("#e2e8f0"), spaceAfter=3)
        )

        # 4. Experiência Profissional
        elements.append(Paragraph("EXPERIÊNCIA PROFISSIONAL RELEVANTE", styles["SectionHeader"]))

        # Cargo 1
        h1 = [
            [
                Paragraph(
                    "Especialista em Operações de Suporte de IA & Automações", styles["JobTitle"]
                ),
                Paragraph("2023 – Presente", styles["JobPeriod"]),
            ],
            [
                Paragraph(
                    "Q1 Digital / Hub de Operações de IA • 100% Remoto", styles["JobCompany"]
                ),
                Paragraph("", styles["JobPeriod"]),
            ],
        ]
        t1 = Table(h1, colWidths=[400, 140])
        t1.setStyle(
            TableStyle(
                [
                    ("LEFTPADDING", (0, 0), (-1, -1), 0),
                    ("RIGHTPADDING", (0, 0), (-1, -1), 0),
                    ("BOTTOMPADDING", (0, 0), (-1, -1), 1),
                    ("TOPPADDING", (0, 0), (-1, -1), 0),
                ]
            )
        )
        elements.append(t1)

        b1 = [
            "• Liderou a configuração, testes e aprimoramento contínuo de agentes de IA de suporte (Intercom Fin e LLMs proprietárias), elevando a taxa de resolução autônoma (FCR) em 38% e mantendo CSAT consistente acima de 94%.",
            "• Estabeleceu procedimentos e diretrizes de resposta (tone of voice), garantindo interações empáticas, claras e sem alucinações factuais, com transição imediata e contextualizada para especialistas humanos sempre que necessário.",
            "• Desenvolveu processos de análise de causa raiz em conversas escalonadas ou insatisfatórias, gerando ciclos de feedback semanais com as equipes de Produto e Conteúdo para atualização imediata das bases de conhecimento.",
            "• Conduziu experimentos de A/B testing antes de cada alteração de workflow ou prompt, mensurando o impacto direto na redução do tempo de resposta e no aumento da precisão das respostas fornecidas aos usuários.",
        ]
        for bullet in b1:
            elements.append(Paragraph(bullet, styles["BulletText"]))

        elements.append(Spacer(1, 2))

        # Cargo 2
        h2 = [
            [
                Paragraph("Analista de Automação de Atendimento & Integrações", styles["JobTitle"]),
                Paragraph("2020 – 2023", styles["JobPeriod"]),
            ],
            [
                Paragraph(
                    "Enterprise Consulting & Suporte ao Cliente • Remoto", styles["JobCompany"]
                ),
                Paragraph("", styles["JobPeriod"]),
            ],
        ]
        t2 = Table(h2, colWidths=[400, 140])
        t2.setStyle(
            TableStyle(
                [
                    ("LEFTPADDING", (0, 0), (-1, -1), 0),
                    ("RIGHTPADDING", (0, 0), (-1, -1), 0),
                    ("BOTTOMPADDING", (0, 0), (-1, -1), 1),
                    ("TOPPADDING", (0, 0), (-1, -1), 0),
                ]
            )
        )
        elements.append(t2)

        b2 = [
            "• Desenvolveu fluxos automatizados de triagem e roteamento de tickets em plataformas de suporte, integrando APIs, webhooks e scripts Python para coleta de feedbacks pós-atendimento.",
            "• Colaborou diretamente com times de Engenharia e Compliance na implementação de salvaguardas de privacidade de dados em conformidade estrita com a LGPD e GDPR em ambientes de atendimento multicanal.",
            "• Documentou procedimentos operacionais e ministrou treinamentos técnicos para agentes de atendimento humano, facilitando a adoção de novas tecnologias de autoatendimento e reduzindo o tempo de onboarding.",
        ]
        for bullet in b2:
            elements.append(Paragraph(bullet, styles["BulletText"]))

        elements.append(
            HRFlowable(width="100%", thickness=0.5, color=colors.HexColor("#e2e8f0"), spaceAfter=3)
        )

        # 5. Formação Acadêmica & Credenciais
        elements.append(Paragraph("FORMAÇÃO ACADÊMICA & CREDENCIAIS", styles["SectionHeader"]))
        edu_bullets = [
            "• <b>Graduação em Análise e Desenvolvimento de Sistemas (ADS):</b> Centro Universitário ETEP (Em andamento) — <i>Base técnica sólida para diálogo com times de Engenharia e Produto</i>.",
            "• <b>GitHub Developer Program — Honraria Pull Shark Gold (Tier 4 / x4):</b> Top 1% em consistência de entregas técnicas e código auditado (github.com/kreftamarcio).",
            "• <b>Especializações Autodidatas Concluídas:</b> Intercom Fin Optimization, IA Conversacional & Customer Experience, Prompt Engineering para Suporte, Gestão de Métricas de CX e LGPD/GDPR (Alura, Coursera, Rocketseat).",
            "• <b>Comunicação & Perfil:</b> Português nativo e Inglês profissional para documentação técnica e colaboração com equipes internacionais distribuídas globalmente (100% Remoto).",
        ]
        for bullet in edu_bullets:
            elements.append(Paragraph(bullet, styles["BulletText"]))

        doc.build(elements)
        print(f"✅ PDF gerado com sucesso em: {out_path}")


if __name__ == "__main__":
    generate_pdf()
