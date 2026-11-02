from __future__ import annotations

from pathlib import Path

import typer
from rich.console import Console
from rich.panel import Panel
from rich.table import Table

from .optimizer import RepoTokenCompressor

app = typer.Typer(help="AI Repo Scraper: Token-Economy Codebase & Skill Compressor")
console = Console()


@app.command()
def compress(
    path: Path = typer.Argument(..., help="Path to local codebase or cloned repository"),
    output: Path = typer.Option(None, "--output", "-o", help="Path to output markdown file"),
    max_tokens: int = typer.Option(
        50000, "--max-tokens", "-m", help="Maximum token budget for output"
    ),
):
    """Scrape and compress repository into dense markdown with 80-95% token savings."""
    console.print(f"[bold cyan]Scanning & compressing repository:[/bold cyan] {path}")
    res = RepoTokenCompressor.compress_directory(path, max_tokens=max_tokens)

    table = Table(title="Compressão Concluída (Token Economy)")
    table.add_column("Métrica", style="cyan")
    table.add_column("Valor", style="bold green")

    table.add_row("Arquivos Escaneados", str(res.total_files_scanned))
    table.add_row("Arquivos Alvo Selecionados", str(res.target_files_found))
    table.add_row("Tokens Brutos Estimados", f"{res.original_estimated_tokens:,}")
    table.add_row("Tokens Otimizados", f"{res.compressed_estimated_tokens:,}")
    table.add_row("Economia de Tokens", f"{res.savings_percentage:.1f}%")
    console.print(table)

    if output:
        output.write_text(res.output_markdown, encoding="utf-8")
        console.print(f"[bold green]Saved optimized markdown to:[/bold green] {output}")
    else:
        console.print(
            Panel(res.output_markdown[:1500] + "\n\n... [TRUNCATED] ...", title="Preview")
        )


if __name__ == "__main__":
    app()
