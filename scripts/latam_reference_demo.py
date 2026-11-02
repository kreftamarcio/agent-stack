"""
LATAM REFERENCE DEMO: PIPELINE END-TO-END DE ELITE
===================================================
Demonstra a integração total do novo Monorepo UV:
1. extreme_stealth_crawl: Extração C-Speed de dados web com bypass de bot.
2. DuckDB + Polars: Filtragem analítica em memória.
3. gemini_tank_core: Análise estruturada estrita com Pydantic v2 via Gemini Flash.
4. ai_repo_scraper: Compressão de repositório com 80%+ de economia de tokens.
"""

from __future__ import annotations

from dotenv import load_dotenv

# Carregar variáveis de ambiente antes de qualquer import de settings
load_dotenv("/home/doido/05_meu_hub_privado/ai-engineer-skills-hub/.env")

from ai_repo_scraper import RepoTokenCompressor

# Importando diretamente as novas bibliotecas do nosso UV Workspace
from extreme_stealth_crawl import FastHTMLDoc, StealthCrawler
from gemini_tank_core import DuckDBAnalyticsTool, GeminiTankEngine
from pydantic import BaseModel, Field
from rich.console import Console
from rich.panel import Panel
from rich.table import Table

console = Console()

class AIInsight(BaseModel):
    headline: str
    category: str
    relevance_to_latam: str = Field(description="Impacto estratégico para a engenharia de IA na América Latina")
    technical_takeaway: str

class MarketIntelligence(BaseModel):
    executive_summary: str
    top_insights: list[AIInsight]

def run_demo():
    console.print(Panel("[bold magenta]🚀 EXECUTANDO PIPELINE LATAM REFERENCE — AI ENGINEER SKILLS HUB[/bold magenta]", expand=False))

    # Etapa 1: C-Speed Scraping com extreme_stealth_crawl
    console.print("\n[bold cyan]1. Extraindo dados web em tempo real (curl_cffi Chrome 120 + Lexbor C)...[/bold cyan]")
    crawler = StealthCrawler()
    page = crawler.fetch("https://news.ycombinator.com")
    console.print(f"✓ Extração concluída em [bold green]{page.total_latency_ms:.1f}ms[/bold green] (Status: {page.status_code})")

    doc = FastHTMLDoc(page.raw_html)
    titles = doc.css(".titleline > a")[:8]
    console.print(f"✓ Parsed [bold yellow]{len(titles)}[/bold yellow] manchetes via Lexbor em {doc.init_time_ms:.2f}ms")

    # Etapa 2: DuckDB SQL em memória
    console.print("\n[bold cyan]2. Análise SQL em memória via DuckDB...[/bold cyan]")
    top_headline = titles[0] if titles else "N/A"
    sql_summary = DuckDBAnalyticsTool.query(
        """
        SELECT ? as top_headline,
               ? as total_headlines_parsed,
               ? as fetch_ms,
               ? as parse_ms
        """,
        [top_headline, len(titles), round(page.fetch_latency_ms, 2), round(page.parse_latency_ms, 2)]
    )
    console.print(sql_summary)

    # Etapa 3: Gemini Tank Core com Pydantic Schema Estrito
    console.print("\n[bold cyan]3. Processando com Google Gemini (Pydantic Schema Estrito)...[/bold cyan]")
    engine = GeminiTankEngine()
    
    prompt = f"""
    Analise as manchetes de tecnologia extraídas abaixo sob a perspectiva de liderança técnica em IA na América Latina:
    {titles}
    
    Identifique os 2 tópicos mais relevantes e gere um sumário executivo.
    """
    
    intelligence = engine.ask_structured(
        prompt=prompt,
        schema=MarketIntelligence,
        system_instruction="Você é o Arquiteto Chefe de IA do Hub Privado Hard Dev. Responda em Português Brasileiro (PT-BR) com alta densidade técnica."
    )
    
    console.print(f"\n[bold green]Sumário Executivo:[/bold green] {intelligence.executive_summary}\n")
    table = Table(title="Top Insights Táticos")
    table.add_column("Manchete", style="cyan")
    table.add_column("Categoria", style="yellow")
    table.add_column("Impacto LATAM", style="green")
    
    for ins in intelligence.top_insights:
        table.add_row(ins.headline, ins.category, ins.relevance_to_latam)
    console.print(table)

    # Etapa 4: AI Repo Scraper (Compressão de Tokens)
    console.print("\n[bold cyan]4. Testando ai-repo-scraper no diretório de prompts...[/bold cyan]")
    comp = RepoTokenCompressor.compress_directory("/home/doido/05_meu_hub_privado/ai-engineer-skills-hub/prompts", max_tokens=10000)
    console.print(f"✓ Economia de tokens obtida: [bold green]{comp.savings_percentage:.1f}%[/bold green] ({comp.original_estimated_tokens} -> {comp.compressed_estimated_tokens} tokens)")

    console.print("\n[bold green]🏆 PIPELINE CONCLUÍDO COM 100% DE SUCESSO! ARSENAL COMPILADO E OPERACIONAL.[/bold green]")

if __name__ == "__main__":
    run_demo()
