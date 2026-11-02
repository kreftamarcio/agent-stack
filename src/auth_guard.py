"""
AUTH GUARD: AUDITORIA E AUTENTICAÇÃO EXTREMA DE CREDENCIAIS
===========================================================
Executa auditoria em tempo real, validação criptográfica de tokens,
inspeção de quotas, medição de latência e detecção de suspensões/revogações.
"""

from __future__ import annotations

import asyncio
import json
import os
import time
from dataclasses import asdict, dataclass
from datetime import UTC, datetime

import httpx
from dotenv import load_dotenv
from rich.console import Console
from rich.panel import Panel
from rich.table import Table

load_dotenv()
console = Console()

@dataclass
class ServiceAuditResult:
    service_name: str
    category: str
    key_name: str
    masked_key: str
    status: str            # AUTHENTICATED, WARNING, SUSPENDED, FAILED, EMPTY
    status_code: int
    latency_ms: float
    identity: str
    quota_or_details: str
    action_required: str

def mask_secret(secret: str | None) -> str:
    if not secret:
        return "[red]NÃO CONFIGURADO[/red]"
    if len(secret) <= 10:
        return f"{secret[:2]}***{secret[-2:]}"
    return f"{secret[:6]}...{secret[-4:]}"

class ExtremeAuthAuditor:
    def __init__(self):
        self.results: list[ServiceAuditResult] = []

    async def audit_all(self) -> list[ServiceAuditResult]:
        async with httpx.AsyncClient(
            timeout=12.0,
            headers={"User-Agent": "Antigravity-Extreme-AuthGuard/2.0"}
        ) as client:
            tasks = [
                # 1. Google Gemini / GenAI
                self._audit_gemini(client),
                # 2. GitHub (Personal)
                self._audit_github_personal(client),
                # 3. GitHub (TACO Token)
                self._audit_github_taco(client),
                # 4. Groq (Keys 1, 2, 3)
                self._audit_groq(client, "GROQ_API_KEY", "Chave Primária"),
                self._audit_groq(client, "GROQ_API_KEY_2", "Chave Secundária"),
                self._audit_groq(client, "GROQ_API_KEY_3", "Chave Terciária"),
                # 5. Hugging Face
                self._audit_huggingface(client),
                # 6. Firecrawl (Keys 1 & 2)
                self._audit_firecrawl(client, "FIRECRAWL_API_KEY", "Chave Primária"),
                self._audit_firecrawl(client, "FIRECRAWL_API_KEY_2", "Chave Backup"),
                # 7. Tavily AI
                self._audit_tavily(client),
                # 8. Exa AI
                self._audit_exa(client),
                # 9. Serper Google
                self._audit_serper(client),
                # 10. ClickUp
                self._audit_clickup(client),
                # 11. Linear
                self._audit_linear(client),
                # 12. E2B Sandbox
                self._audit_e2b(client),
                # 13. Context7
                self._audit_context7(client),
                # 14. Ollama Local
                self._audit_ollama(client),
            ]
            self.results = await asyncio.gather(*tasks)
            return self.results

    async def _audit_gemini(self, client: httpx.AsyncClient) -> ServiceAuditResult:
        key = os.getenv("GEMINI_API_KEY") or os.getenv("GOOGLE_API_KEY")
        if not key:
            return ServiceAuditResult("Google Gemini", "LLM & Vision", "GEMINI_API_KEY", mask_secret(key), "EMPTY", 0, 0, "N/A", "Chave ausente", "Adicionar chave")

        t0 = time.perf_counter()
        try:
            r = await client.get(f"https://generativelanguage.googleapis.com/v1beta/models?key={key}")
            latency = (time.perf_counter() - t0) * 1000
            if r.status_code == 200:
                models = r.json().get("models", [])
                gemini_count = sum(1 for m in models if "gemini" in m.get("name", ""))
                return ServiceAuditResult("Google Gemini", "LLM & Vision", "GEMINI_API_KEY", mask_secret(key), "AUTHENTICATED", 200, latency, "Google AI Studio", f"{gemini_count} modelos Gemini disponíveis", "Nenhuma (Pronto)")
            return ServiceAuditResult("Google Gemini", "LLM & Vision", "GEMINI_API_KEY", mask_secret(key), "FAILED", r.status_code, latency, "N/A", r.text[:60], "Verificar validade no Google AI Studio")
        except Exception as e:
            return ServiceAuditResult("Google Gemini", "LLM & Vision", "GEMINI_API_KEY", mask_secret(key), "FAILED", 0, 0, "N/A", str(e), "Checar conexão")

    async def _audit_github_personal(self, client: httpx.AsyncClient) -> ServiceAuditResult:
        key = os.getenv("GITHUB_TOKEN") or os.getenv("GH_TOKEN") or os.getenv("KREFTAMARCIO_GH_TOKEN")
        if not key:
            return ServiceAuditResult("GitHub (Pessoal)", "Code & Repos", "GITHUB_TOKEN", mask_secret(key), "EMPTY", 0, 0, "N/A", "Chave ausente", "Adicionar token")

        t0 = time.perf_counter()
        try:
            r = await client.get("https://api.github.com/user", headers={"Authorization": f"Bearer {key}"})
            latency = (time.perf_counter() - t0) * 1000
            if r.status_code == 200:
                data = r.json()
                login = data.get("login")
                rate_limit = r.headers.get("x-ratelimit-remaining", "5000")
                scopes = r.headers.get("x-oauth-scopes", "fine-grained")
                return ServiceAuditResult("GitHub (Pessoal)", "Code & Repos", "GITHUB_TOKEN", mask_secret(key), "AUTHENTICATED", 200, latency, f"@{login}", f"Rate Limit: {rate_limit} | Scopes: {scopes}", "Nenhuma (Pronto)")
            return ServiceAuditResult("GitHub (Pessoal)", "Code & Repos", "GITHUB_TOKEN", mask_secret(key), "FAILED", r.status_code, latency, "N/A", r.text[:60], "Renovar Token")
        except Exception as e:
            return ServiceAuditResult("GitHub (Pessoal)", "Code & Repos", "GITHUB_TOKEN", mask_secret(key), "FAILED", 0, 0, "N/A", str(e), "Checar conexão")

    async def _audit_github_taco(self, client: httpx.AsyncClient) -> ServiceAuditResult:
        key = os.getenv("TACO_GITHUB_TOKEN")
        if not key:
            return ServiceAuditResult("GitHub (TACO)", "Code & Repos", "TACO_GITHUB_TOKEN", mask_secret(key), "EMPTY", 0, 0, "N/A", "Chave ausente", "N/A")

        t0 = time.perf_counter()
        try:
            r = await client.get("https://api.github.com/user", headers={"Authorization": f"Bearer {key}"})
            latency = (time.perf_counter() - t0) * 1000
            if r.status_code == 200:
                login = r.json().get("login")
                return ServiceAuditResult("GitHub (TACO)", "Code & Repos", "TACO_GITHUB_TOKEN", mask_secret(key), "AUTHENTICATED", 200, latency, f"@{login}", "Ativo", "Nenhuma")
            elif r.status_code == 403 and "suspended" in r.text.lower():
                return ServiceAuditResult("GitHub (TACO)", "Code & Repos", "TACO_GITHUB_TOKEN", mask_secret(key), "SUSPENDED", 403, latency, "CONTA SUSPENSA", "GitHub bloqueou esta conta TACO", "Remover do .env ou recuperar conta no GitHub")
            return ServiceAuditResult("GitHub (TACO)", "Code & Repos", "TACO_GITHUB_TOKEN", mask_secret(key), "FAILED", r.status_code, latency, "N/A", r.text[:60], "Verificar credencial")
        except Exception as e:
            return ServiceAuditResult("GitHub (TACO)", "Code & Repos", "TACO_GITHUB_TOKEN", mask_secret(key), "FAILED", 0, 0, "N/A", str(e), "Checar conexão")

    async def _audit_groq(self, client: httpx.AsyncClient, var_name: str, label: str) -> ServiceAuditResult:
        key = os.getenv(var_name)
        if not key:
            return ServiceAuditResult(f"Groq ({label})", "Fast LPU Inference", var_name, mask_secret(key), "EMPTY", 0, 0, "N/A", "Chave ausente", "Opcional")

        t0 = time.perf_counter()
        try:
            r = await client.get("https://api.groq.com/openai/v1/models", headers={"Authorization": f"Bearer {key}"})
            latency = (time.perf_counter() - t0) * 1000
            if r.status_code == 200:
                models_count = len(r.json().get("data", []))
                return ServiceAuditResult(f"Groq ({label})", "Fast LPU Inference", var_name, mask_secret(key), "AUTHENTICATED", 200, latency, "Groq Cloud LPU", f"{models_count} modelos disponíveis (Llama 3.3, etc.)", "Nenhuma (Pronto)")
            return ServiceAuditResult(f"Groq ({label})", "Fast LPU Inference", var_name, mask_secret(key), "FAILED", r.status_code, latency, "N/A", r.text[:60], "Atualizar chave")
        except Exception as e:
            return ServiceAuditResult(f"Groq ({label})", "Fast LPU Inference", var_name, mask_secret(key), "FAILED", 0, 0, "N/A", str(e), "Checar conexão")

    async def _audit_huggingface(self, client: httpx.AsyncClient) -> ServiceAuditResult:
        key = os.getenv("HF_TOKEN") or os.getenv("HUGGINGFACEHUB_API_TOKEN")
        if not key:
            return ServiceAuditResult("Hugging Face", "Model Hub & Embeddings", "HF_TOKEN", mask_secret(key), "EMPTY", 0, 0, "N/A", "Chave ausente", "Adicionar token")

        t0 = time.perf_counter()
        try:
            r = await client.get("https://huggingface.co/api/whoami-v2", headers={"Authorization": f"Bearer {key}"})
            latency = (time.perf_counter() - t0) * 1000
            if r.status_code == 200:
                data = r.json()
                name = data.get("name")
                orgs = len(data.get("orgs", []))
                return ServiceAuditResult("Hugging Face", "Model Hub & Embeddings", "HF_TOKEN", mask_secret(key), "AUTHENTICATED", 200, latency, f"@{name}", f"{orgs} organizações vinculadas", "Nenhuma (Pronto)")
            return ServiceAuditResult("Hugging Face", "Model Hub & Embeddings", "HF_TOKEN", mask_secret(key), "FAILED", r.status_code, latency, "N/A", r.text[:60], "Renovar chave")
        except Exception as e:
            return ServiceAuditResult("Hugging Face", "Model Hub & Embeddings", "HF_TOKEN", mask_secret(key), "FAILED", 0, 0, "N/A", str(e), "Checar conexão")

    async def _audit_firecrawl(self, client: httpx.AsyncClient, var_name: str, label: str) -> ServiceAuditResult:
        key = os.getenv(var_name)
        if not key:
            return ServiceAuditResult(f"Firecrawl ({label})", "Web Scraping API", var_name, mask_secret(key), "EMPTY", 0, 0, "N/A", "Chave ausente", "Opcional")

        t0 = time.perf_counter()
        try:
            r = await client.get("https://api.firecrawl.dev/v1/team/credit-usage", headers={"Authorization": f"Bearer {key}"})
            latency = (time.perf_counter() - t0) * 1000
            if r.status_code == 200:
                credits_info = r.json().get("data", {})
                rem = credits_info.get("remaining_credits", 0)
                plan = credits_info.get("plan_credits", 0)
                return ServiceAuditResult(f"Firecrawl ({label})", "Web Scraping API", var_name, mask_secret(key), "AUTHENTICATED", 200, latency, "Firecrawl Cloud", f"{rem}/{plan} créditos restantes", "Nenhuma (Pronto)")
            return ServiceAuditResult(f"Firecrawl ({label})", "Web Scraping API", var_name, mask_secret(key), "FAILED", r.status_code, latency, "N/A", r.text[:60], "Verificar créditos")
        except Exception as e:
            return ServiceAuditResult(f"Firecrawl ({label})", "Web Scraping API", var_name, mask_secret(key), "FAILED", 0, 0, "N/A", str(e), "Checar conexão")

    async def _audit_tavily(self, client: httpx.AsyncClient) -> ServiceAuditResult:
        key = os.getenv("TAVILY_API_KEY")
        if not key:
            return ServiceAuditResult("Tavily AI", "Search Engine for LLMs", "TAVILY_API_KEY", mask_secret(key), "EMPTY", 0, 0, "N/A", "Chave ausente", "Adicionar token")

        t0 = time.perf_counter()
        try:
            r = await client.post("https://api.tavily.com/search", json={"api_key": key, "query": "ping", "max_results": 1})
            latency = (time.perf_counter() - t0) * 1000
            if r.status_code == 200:
                return ServiceAuditResult("Tavily AI", "Search Engine for LLMs", "TAVILY_API_KEY", mask_secret(key), "AUTHENTICATED", 200, latency, "Tavily Engine", "Live Search Operacional", "Nenhuma (Pronto)")
            return ServiceAuditResult("Tavily AI", "Search Engine for LLMs", "TAVILY_API_KEY", mask_secret(key), "FAILED", r.status_code, latency, "N/A", r.text[:60], "Verificar plano Tavily")
        except Exception as e:
            return ServiceAuditResult("Tavily AI", "Search Engine for LLMs", "TAVILY_API_KEY", mask_secret(key), "FAILED", 0, 0, "N/A", str(e), "Checar conexão")

    async def _audit_exa(self, client: httpx.AsyncClient) -> ServiceAuditResult:
        key = os.getenv("EXA_API_KEY")
        if not key:
            return ServiceAuditResult("Exa AI", "Semantic Search API", "EXA_API_KEY", mask_secret(key), "EMPTY", 0, 0, "N/A", "Chave ausente", "Adicionar token")

        t0 = time.perf_counter()
        try:
            r = await client.post("https://api.exa.ai/search", headers={"x-api-key": key, "Content-Type": "application/json"}, json={"query": "ping", "numResults": 1})
            latency = (time.perf_counter() - t0) * 1000
            if r.status_code == 200:
                return ServiceAuditResult("Exa AI", "Semantic Search API", "EXA_API_KEY", mask_secret(key), "AUTHENTICATED", 200, latency, "Exa Neural Search", "Live Neural Search Operacional", "Nenhuma (Pronto)")
            return ServiceAuditResult("Exa AI", "Semantic Search API", "EXA_API_KEY", mask_secret(key), "FAILED", r.status_code, latency, "N/A", r.text[:60], "Verificar chave Exa")
        except Exception as e:
            return ServiceAuditResult("Exa AI", "Semantic Search API", "EXA_API_KEY", mask_secret(key), "FAILED", 0, 0, "N/A", str(e), "Checar conexão")

    async def _audit_serper(self, client: httpx.AsyncClient) -> ServiceAuditResult:
        key = os.getenv("SERPER_API_KEY")
        if not key:
            return ServiceAuditResult("Serper Google", "Google Search API", "SERPER_API_KEY", mask_secret(key), "EMPTY", 0, 0, "N/A", "Chave ausente", "Adicionar token")

        t0 = time.perf_counter()
        try:
            r = await client.post("https://google.serper.dev/search", headers={"X-API-KEY": key, "Content-Type": "application/json"}, json={"q": "ping"})
            latency = (time.perf_counter() - t0) * 1000
            if r.status_code == 200:
                return ServiceAuditResult("Serper Google", "Google Search API", "SERPER_API_KEY", mask_secret(key), "AUTHENTICATED", 200, latency, "Google Serper", "Google SERP Query Operacional", "Nenhuma (Pronto)")
            return ServiceAuditResult("Serper Google", "Google Search API", "SERPER_API_KEY", mask_secret(key), "FAILED", r.status_code, latency, "N/A", r.text[:60], "Verificar créditos")
        except Exception as e:
            return ServiceAuditResult("Serper Google", "Google Search API", "SERPER_API_KEY", mask_secret(key), "FAILED", 0, 0, "N/A", str(e), "Checar conexão")

    async def _audit_clickup(self, client: httpx.AsyncClient) -> ServiceAuditResult:
        key = os.getenv("CLICKUP_API_KEY") or os.getenv("CLICKUP_API_TOKEN")
        if not key:
            return ServiceAuditResult("ClickUp", "Project Management", "CLICKUP_API_KEY", mask_secret(key), "EMPTY", 0, 0, "N/A", "Chave ausente", "Adicionar token")

        t0 = time.perf_counter()
        try:
            r = await client.get("https://api.clickup.com/api/v2/user", headers={"Authorization": key})
            latency = (time.perf_counter() - t0) * 1000
            if r.status_code == 200:
                username = r.json().get("user", {}).get("username", "N/A")
                email = r.json().get("user", {}).get("email", "N/A")
                return ServiceAuditResult("ClickUp", "Project Management", "CLICKUP_API_KEY", mask_secret(key), "AUTHENTICATED", 200, latency, f"{username} ({email})", "Workspace Conectado", "Nenhuma (Pronto)")
            return ServiceAuditResult("ClickUp", "Project Management", "CLICKUP_API_KEY", mask_secret(key), "FAILED", r.status_code, latency, "N/A", r.text[:60], "Atualizar token ClickUp")
        except Exception as e:
            return ServiceAuditResult("ClickUp", "Project Management", "CLICKUP_API_KEY", mask_secret(key), "FAILED", 0, 0, "N/A", str(e), "Checar conexão")

    async def _audit_linear(self, client: httpx.AsyncClient) -> ServiceAuditResult:
        key = os.getenv("LINEAR_API_KEY") or os.getenv("LINEAR_ACCESS_TOKEN")
        if not key:
            return ServiceAuditResult("Linear", "Issue Tracker & Dev", "LINEAR_API_KEY", mask_secret(key), "EMPTY", 0, 0, "N/A", "Chave ausente", "Adicionar token")

        t0 = time.perf_counter()
        try:
            r = await client.post(
                "https://api.linear.app/graphql",
                headers={"Authorization": key, "Content-Type": "application/json"},
                json={"query": "query { viewer { id name email } }"}
            )
            latency = (time.perf_counter() - t0) * 1000
            if r.status_code == 200:
                viewer = r.json().get("data", {}).get("viewer", {})
                name = viewer.get("name", "N/A")
                email = viewer.get("email", "N/A")
                return ServiceAuditResult("Linear", "Issue Tracker & Dev", "LINEAR_API_KEY", mask_secret(key), "AUTHENTICATED", 200, latency, f"{name} ({email})", "Workspace Linear Ativo", "Nenhuma (Pronto)")
            return ServiceAuditResult("Linear", "Issue Tracker & Dev", "LINEAR_API_KEY", mask_secret(key), "FAILED", r.status_code, latency, "N/A", r.text[:60], "Verificar token Linear")
        except Exception as e:
            return ServiceAuditResult("Linear", "Issue Tracker & Dev", "LINEAR_API_KEY", mask_secret(key), "FAILED", 0, 0, "N/A", str(e), "Checar conexão")

    async def _audit_e2b(self, client: httpx.AsyncClient) -> ServiceAuditResult:
        key = os.getenv("E2B_API_KEY")
        if not key:
            return ServiceAuditResult("E2B Code Sandbox", "Execution Sandboxes", "E2B_API_KEY", mask_secret(key), "EMPTY", 0, 0, "N/A", "Chave ausente", "Adicionar token")

        t0 = time.perf_counter()
        try:
            r = await client.get("https://api.e2b.dev/sandboxes", headers={"X-API-KEY": key})
            latency = (time.perf_counter() - t0) * 1000
            if r.status_code == 200:
                return ServiceAuditResult("E2B Code Sandbox", "Execution Sandboxes", "E2B_API_KEY", mask_secret(key), "AUTHENTICATED", 200, latency, "E2B Cloud", "API de Sandbox Operacional", "Nenhuma (Pronto)")
            return ServiceAuditResult("E2B Code Sandbox", "Execution Sandboxes", "E2B_API_KEY", mask_secret(key), "FAILED", r.status_code, latency, "N/A", r.text[:60], "Verificar chave E2B")
        except Exception as e:
            return ServiceAuditResult("E2B Code Sandbox", "Execution Sandboxes", "E2B_API_KEY", mask_secret(key), "FAILED", 0, 0, "N/A", str(e), "Checar conexão")

    async def _audit_context7(self, client: httpx.AsyncClient) -> ServiceAuditResult:
        key = os.getenv("CONTEXT7_API_KEY")
        if not key:
            return ServiceAuditResult("Context7 Docs", "Doc Retrieval API", "CONTEXT7_API_KEY", mask_secret(key), "EMPTY", 0, 0, "N/A", "Chave ausente", "Adicionar token")

        t0 = time.perf_counter()
        try:
            r = await client.get("https://context7.com/api/v1/pola-rs/polars", headers={"Authorization": f"Bearer {key}"})
            latency = (time.perf_counter() - t0) * 1000
            if r.status_code == 200:
                return ServiceAuditResult("Context7 Docs", "Doc Retrieval API", "CONTEXT7_API_KEY", mask_secret(key), "AUTHENTICATED", 200, latency, "Context7 Cloud", "Acesso aos docs de lib validado", "Nenhuma (Pronto)")
            return ServiceAuditResult("Context7 Docs", "Doc Retrieval API", "CONTEXT7_API_KEY", mask_secret(key), "FAILED", r.status_code, latency, "N/A", r.text[:60], "Verificar chave Context7")
        except Exception as e:
            return ServiceAuditResult("Context7 Docs", "Doc Retrieval API", "CONTEXT7_API_KEY", mask_secret(key), "FAILED", 0, 0, "N/A", str(e), "Checar conexão")

    async def _audit_ollama(self, client: httpx.AsyncClient) -> ServiceAuditResult:
        base_url = os.getenv("OLLAMA_BASE_URL", "http://localhost:11434")
        t0 = time.perf_counter()
        try:
            r = await client.get(f"{base_url}/api/tags")
            latency = (time.perf_counter() - t0) * 1000
            if r.status_code == 200:
                models = [m.get("name") for m in r.json().get("models", [])]
                return ServiceAuditResult("Ollama (Local)", "Local LLM Daemon", "OLLAMA_BASE_URL", base_url, "AUTHENTICATED", 200, latency, "Localhost", f"{len(models)} modelos locais", "Nenhuma")
            return ServiceAuditResult("Ollama (Local)", "Local LLM Daemon", "OLLAMA_BASE_URL", base_url, "WARNING", r.status_code, latency, "N/A", "Daemon não respondeu 200", "Iniciar Ollama")
        except Exception:
            return ServiceAuditResult("Ollama (Local)", "Local LLM Daemon", "OLLAMA_BASE_URL", base_url, "WARNING", 0, 0, "OFFLINE", "Serviço local inativo (Normal se offline)", "Iniciar: ollama serve")

def render_report(results: list[ServiceAuditResult]):
    table = Table(title="🛡️ AUDITORIA EXTREMA DE AUTENTICAÇÃO E CREDENCIAIS (ESTADO DA ARTE)", show_lines=True)
    table.add_column("Serviço / Provedor", style="bold cyan", width=18)
    table.add_column("Categoria", style="magenta", width=16)
    table.add_column("Status", justify="center", width=15)
    table.add_column("Latência", justify="right", width=10)
    table.add_column("Identidade Autenticada", style="green", width=22)
    table.add_column("Quota / Detalhes de Telemetria", style="yellow", width=32)
    table.add_column("Ação Tática", style="bold red", width=20)

    for r in results:
        if r.status == "AUTHENTICATED":
            status_text = "[bold green]🟢 ATIVO (200)[/bold green]"
            action_text = "[dim green]Pronto para uso[/dim green]"
        elif r.status == "SUSPENDED":
            status_text = "[bold red]🔴 SUSPENSO[/bold red]"
            action_text = f"[bold red]{r.action_required}[/bold red]"
        elif r.status == "WARNING":
            status_text = "[yellow]🟡 OFFLINE[/yellow]"
            action_text = f"[yellow]{r.action_required}[/yellow]"
        elif r.status == "EMPTY":
            status_text = "[white]⚪ VAZIO[/white]"
            action_text = f"[white]{r.action_required}[/white]"
        else:
            status_text = f"[red]❌ ERRO ({r.status_code})[/red]"
            action_text = f"[red]{r.action_required}[/red]"

        lat_text = f"{r.latency_ms:.1f} ms" if r.latency_ms > 0 else "-"
        table.add_row(
            r.service_name,
            r.category,
            status_text,
            lat_text,
            r.identity,
            r.quota_or_details,
            action_text
        )

    console.print(table)

def save_audit_artifact(results: list[ServiceAuditResult]):
    artifact_path = "/home/doido/05_meu_hub_privado/ai-engineer-skills-hub/auth_audit_report.json"
    data = {
        "audit_timestamp": datetime.now(UTC).isoformat(),
        "total_services_audited": len(results),
        "authenticated_count": sum(1 for r in results if r.status == "AUTHENTICATED"),
        "critical_issues_count": sum(1 for r in results if r.status in ("SUSPENDED", "FAILED")),
        "services": [asdict(r) for r in results]
    }
    with open(artifact_path, "w", encoding="utf-8") as f:
        json.dump(data, f, indent=2, ensure_ascii=False)
    console.print(f"\n💾 [bold green]Certificado de Auditoria salvo em:[/bold green] {artifact_path}")

async def main():
    console.print(Panel.fit("[bold yellow]🚀 DISPARANDO AUDITORIA EXTREMA DE TODAS AS CREDENCIAIS DE COMBATE...[/bold yellow]"))
    auditor = ExtremeAuthAuditor()
    results = await auditor.audit_all()
    render_report(results)
    save_audit_artifact(results)

if __name__ == "__main__":
    asyncio.run(main())

