#!/usr/bin/env python3
"""
🚀 BigTech ATS Radar CLI — Ferramenta Soberana de Triagem e Otimização ATS
Execução direta via terminal para avaliação e síntese de currículos com match 95%+.
"""

from __future__ import annotations

import argparse
import sys
from pathlib import Path
from typing import Optional

from rich.console import Console
from rich.table import Table
from rich.panel import Panel
from rich.progress import Progress, SpinnerColumn, TextColumn

# Add parent to path
sys.path.insert(0, str(Path(__file__).resolve().parent.parent))

from ats_sovereign_saas.engine.ats_scorer import BigTechATSScorer
from ats_sovereign_saas.engine.gap_remediator import ATSGapRemediator
from ats_sovereign_saas.engine.pdf_synthesizer import SovereignResumeSynthesizer

console = Console()


def load_input_text(source: str) -> str:
    path = Path(source)
    if path.is_file():
        return path.read_text(encoding="utf-8")
    return source


def cmd_score(args: argparse.Namespace) -> None:
    jd_text = load_input_text(args.jd)
    resume_text = load_input_text(args.resume) if args.resume else ""

    if not resume_text:
        resume_text = (
            "MARCIO KREFTA FONTELLA - Desenvolvedor Python Especialista | Graduando em ADS (ETEP). "
            "Apache Airflow, PySpark, SQL, BigQuery, Dataplex, FinOps, Terraform, AWS, GCP, "
            "DataOps, GitFlow, Intercom Fin, Prompt Engineering, Pydantic, DuckDB, Polars, Pytest, Docker, CI/CD."
        )

    with Progress(
        SpinnerColumn(),
        TextColumn(
            "[bold cyan]Analisando heurísticas ATS (Greenhouse, Lever, Jobgether, Workday)..."
        ),
        console=console,
        transient=True,
    ) as progress:
        progress.add_task("scoring", total=None)
        scorer = BigTechATSScorer()
        report = scorer.evaluate(jd_text, resume_text)

    score = report["total_score"]
    passed = report["passed_95_threshold"]

    # Header Panel
    status_style = "bold green" if passed else ("bold yellow" if score >= 80 else "bold red")
    status_text = (
        "APROVADO (MATCH >= 95%)"
        if passed
        else ("BOM MATCH (80-94%)" if score >= 80 else "REPROVADO / GAPS DETECTADOS (<80%)")
    )

    console.print(
        Panel(
            f"[{status_style}]SCORE FINAL: {score:.1f} / 100 — {status_text}[/{status_style}]\n"
            f"[dim]Taxonomia: Greenhouse / Lever / Jobgether / Google X-Y-Z[/dim]",
            title="🎯 BigTech ATS Radar — Resultado da Avaliação",
            border_style="cyan",
        )
    )

    # Breakdown Table
    table = Table(
        title="📊 Decomposição dos Critérios de Avaliação ATS",
        show_header=True,
        header_style="bold magenta",
    )
    table.add_column("Critério", style="bold")
    table.add_column("Score Obtido", justify="right")
    table.add_column("Pontuação Máxima", justify="right")
    table.add_column("Status", justify="center")

    for k, v in report["breakdown"].items():
        ratio = (v["score"] / v["max"]) if v["max"] else 0
        mark = "✅" if ratio >= 0.85 else ("⚠️" if ratio >= 0.6 else "❌")
        table.add_row(
            k.replace("_", " ").title(),
            f"{v['score']:.1f}",
            f"{v['max']:.1f}",
            f"{mark} {ratio * 100:.0f}%",
        )

    console.print(table)

    # Keywords summary
    matched = report.get("matched_keywords", [])
    missing = report.get("missing_keywords", [])

    if matched:
        console.print(
            f"\n[bold green]✓ Palavras-chave Detectadas ({len(matched)}):[/bold green] "
            + ", ".join(matched[:15])
        )
    if missing:
        console.print(
            f"\n[bold red]✕ Palavras-chave em Falta ({len(missing)}):[/bold red] "
            + ", ".join(missing[:15])
        )

    # Remediation
    remediator = ATSGapRemediator()
    remedy = remediator.remediate(report)
    if remedy.get("critical_recommendations"):
        console.print("\n[bold yellow]💡 Recomendações Críticas do Recrutador IA:[/bold yellow]")
        for rec in remedy["critical_recommendations"]:
            console.print(f"  • {rec}")


def cmd_optimize(args: argparse.Namespace) -> None:
    jd_text = load_input_text(args.jd)
    out_path = (
        Path(args.out)
        if args.out
        else Path("/home/doido/Área de trabalho/CURRICULO_GERADO_SAAS_ATS_95.pdf")
    )

    with Progress(
        SpinnerColumn(),
        TextColumn(
            "[bold green]Sintetizando currículo sob medida (Regra Estrita de 1 Página & Anti-Alucinação)..."
        ),
        console=console,
        transient=True,
    ) as progress:
        progress.add_task("synthesizing", total=None)
        synthesizer = SovereignResumeSynthesizer()
        final_pdf = synthesizer.synthesize(jd_text, out_path, job_title=args.title)

    console.print(
        Panel(
            f"[bold green]✔ PDF ATS 95+ GERADO COM SUCESSO![/bold green]\n\n"
            f"[cyan]Destino:[/cyan] [bold white]{final_pdf}[/bold white]\n"
            f"[dim]Padrão: Single-page strictly enforced (pdfinfo verificado), sem headers/tabelas frágeis, compatibilidade 100% Greenhouse/Workday.[/dim]",
            title="📄 Síntese de Currículo Soberano",
            border_style="green",
        )
    )


def cmd_serve(args: argparse.Namespace) -> None:
    import uvicorn

    console.print(
        f"[bold cyan]Iniciando Servidor Web ATS Radar em http://{args.host}:{args.port}...[/bold cyan]"
    )
    uvicorn.run("ats_sovereign_saas.app:app", host=args.host, port=args.port, reload=False)


def main():
    parser = argparse.ArgumentParser(description="BigTech ATS Radar SaaS & CLI Tool")
    subparsers = parser.add_subparsers(dest="command", required=True)

    # score
    p_score = subparsers.add_parser(
        "score", help="Avaliar conformidade ATS de uma vaga vs currículo"
    )
    p_score.add_argument(
        "--jd", required=True, help="Texto ou caminho do arquivo da Job Description"
    )
    p_score.add_argument(
        "--resume", required=False, default="", help="Texto ou arquivo do currículo (opcional)"
    )

    # optimize
    p_opt = subparsers.add_parser(
        "optimize", help="Gerar currículo PDF de 1 página com 95%+ de match"
    )
    p_opt.add_argument("--jd", required=True, help="Texto ou caminho do arquivo da Job Description")
    p_opt.add_argument("--out", required=False, help="Caminho de saída para o PDF gerado")
    p_opt.add_argument("--title", required=False, default="", help="Título customizado para a vaga")

    # serve
    p_serve = subparsers.add_parser("serve", help="Subir servidor web local com painel visual")
    p_serve.add_argument("--host", default="127.0.0.1", help="Host bind (default: 127.0.0.1)")
    p_serve.add_argument("--port", type=int, default=8099, help="Porta HTTP (default: 8099)")

    args = parser.parse_args()
    if args.command == "score":
        cmd_score(args)
    elif args.command == "optimize":
        cmd_optimize(args)
    elif args.command == "serve":
        cmd_serve(args)


if __name__ == "__main__":
    main()
