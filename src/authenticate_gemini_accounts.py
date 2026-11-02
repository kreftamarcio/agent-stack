#!/usr/bin/env python3
"""
authenticate_gemini_accounts.py
=============================================================================
CENTRAL SOBERANA: GESTÃO E ROTAÇÃO NUMERADA DE CONTAS GOOGLE AI PRO (JIO)
=============================================================================
Gerencia o cofre de 25+ contas do Google AI Pro (Jio/Gemini), com índices
numerados oficiais [01] a [25], vinculados aos perfis dedicados do Google Chrome.
"""

from __future__ import annotations

import argparse
import json
import os
import re
import shutil
import subprocess
import sys
import time
from dataclasses import dataclass
from datetime import datetime, timezone
from pathlib import Path
from typing import Any, Dict, List, Optional, Tuple

import httpx
from rich.console import Console
from rich.panel import Panel
from rich.table import Table

console = Console()

GEMINI_DIR = Path.home() / ".gemini"
PROFILES_DIR = GEMINI_DIR / "account_profiles"
CREDS_FILE = GEMINI_DIR / "oauth_creds.json"
ACCOUNTS_FILE = GEMINI_DIR / "google_accounts.json"
CHROME_CONFIG_DIR = Path.home() / ".config" / "google-chrome"

PROFILES_DIR.mkdir(parents=True, exist_ok=True)


@dataclass
class AccountTokenStatus:
    index: int
    alias: str
    email: str
    chrome_profile: str
    is_active: bool
    has_creds: bool
    has_refresh_token: bool
    access_token_valid: bool
    expiry_datetime: Optional[str]
    latency_ms: float
    google_verified: bool
    error_message: Optional[str] = None


class GeminiAccountManager:
    """Gerenciador de Contas Numeradas do Google AI Pro para o Antigravity IDE."""

    GOOGLE_USERINFO_URL = "https://www.googleapis.com/oauth2/v3/userinfo"

    def __init__(self) -> None:
        pass

    def get_active_account_email(self) -> str:
        """Obtém o e-mail da conta ativa registrada no Antigravity."""
        if ACCOUNTS_FILE.exists():
            try:
                with open(ACCOUNTS_FILE, "r", encoding="utf-8") as f:
                    data = json.load(f)
                    return str(data.get("active", "desconhecido"))
            except Exception:
                pass
        return "desconhecido"

    def get_indexed_accounts(self) -> List[Dict[str, Any]]:
        """Retorna todas as contas cadastradas ordenadas pelo número do perfil [01..25]."""
        accounts = []
        for p in PROFILES_DIR.iterdir():
            if not p.is_dir():
                continue
            meta_file = p / "metadata.json"
            email = p.name
            chrome_prof = "N/A"
            prof_num = 999

            if meta_file.exists():
                try:
                    with open(meta_file, "r", encoding="utf-8") as f:
                        meta = json.load(f)
                        email = meta.get("google_email", p.name)
                        chrome_prof = meta.get("chrome_profile", "N/A")
                except Exception:
                    pass

            # Extrai o número do Profile (ex: "Profile 5" -> 5)
            match = re.search(r"Profile\s*(\d+)", chrome_prof, re.IGNORECASE)
            if match:
                prof_num = int(match.group(1))

            has_creds = (p / "oauth_creds.json").exists()
            accounts.append({
                "dir_name": p.name,
                "email": email,
                "chrome_profile": chrome_prof,
                "order_key": prof_num,
                "has_creds": has_creds
            })

        # Ordena pelo número do Profile e atribui índice 1-based
        accounts.sort(key=lambda x: (x["order_key"], x["email"]))
        indexed = []
        for idx, acc in enumerate(accounts, start=1):
            acc["index"] = idx
            indexed.append(acc)
        return indexed

    def find_account(self, identifier: str) -> Optional[Dict[str, Any]]:
        """Localiza uma conta por número de índice (ex: '1', '01'), alias, ou e-mail."""
        indexed = self.get_indexed_accounts()
        identifier_clean = identifier.strip().lower()

        # Checa se é número
        if identifier_clean.isdigit():
            target_idx = int(identifier_clean)
            for acc in indexed:
                if acc["index"] == target_idx or acc["order_key"] == target_idx:
                    return acc

        # Checa por email ou diretório
        for acc in indexed:
            if acc["email"].lower() == identifier_clean or acc["dir_name"].lower() == identifier_clean:
                return acc
            if identifier_clean in acc["email"].lower():
                return acc

        return None

    def read_credentials(self, creds_path: Path) -> Optional[Dict[str, Any]]:
        """Lê arquivo de credenciais OAuth de forma segura."""
        if not creds_path.exists():
            return None
        try:
            with open(creds_path, "r", encoding="utf-8") as f:
                return json.load(f)
        except Exception:
            return None

    def validate_token_online(self, access_token: str) -> Dict[str, Any]:
        """Valida o access token diretamente contra os endpoints do Google."""
        t0 = time.perf_counter()
        headers = {"Authorization": f"Bearer {access_token}"}
        try:
            with httpx.Client(timeout=6.0) as client:
                resp = client.get(self.GOOGLE_USERINFO_URL, headers=headers)
                latency = (time.perf_counter() - t0) * 1000.0
                if resp.status_code == 200:
                    info = resp.json()
                    return {
                        "valid": True,
                        "email": info.get("email"),
                        "verified_email": info.get("email_verified", False),
                        "latency_ms": latency,
                        "error": None
                    }
                else:
                    return {
                        "valid": False,
                        "email": None,
                        "verified_email": False,
                        "latency_ms": latency,
                        "error": f"HTTP {resp.status_code}"
                    }
        except Exception as e:
            latency = (time.perf_counter() - t0) * 1000.0
            return {
                "valid": False,
                "email": None,
                "verified_email": False,
                "latency_ms": latency,
                "error": "Timeout / Offline"
            }

    def inspect_account(self, acc: Dict[str, Any], active_email: str) -> AccountTokenStatus:
        """Inspeciona o status criptográfico e de quota da conta."""
        creds_path = PROFILES_DIR / acc["dir_name"] / "oauth_creds.json"
        is_active = (acc["email"] == active_email or acc["dir_name"] == active_email)

        # Se for a ativa na IDE, confere o arquivo atual de ~/.gemini/
        if is_active and CREDS_FILE.exists():
            creds_path = CREDS_FILE

        creds = self.read_credentials(creds_path)
        if not creds:
            return AccountTokenStatus(
                index=acc["index"],
                alias=acc["dir_name"],
                email=acc["email"],
                chrome_profile=acc["chrome_profile"],
                is_active=is_active,
                has_creds=False,
                has_refresh_token=False,
                access_token_valid=False,
                expiry_datetime=None,
                latency_ms=0.0,
                google_verified=False,
                error_message="Pendente de 1º Login na IDE"
            )

        access_token = creds.get("access_token", "")
        refresh_token = bool(creds.get("refresh_token"))
        expiry_ms = creds.get("expiry_date")
        expiry_str = None
        if expiry_ms:
            expiry_dt = datetime.fromtimestamp(expiry_ms / 1000.0, tz=timezone.utc).astimezone()
            expiry_str = expiry_dt.strftime("%d/%m %H:%M")

        validation = self.validate_token_online(access_token) if access_token else {"valid": False, "latency_ms": 0.0}

        return AccountTokenStatus(
            index=acc["index"],
            alias=acc["dir_name"],
            email=acc["email"],
            chrome_profile=acc["chrome_profile"],
            is_active=is_active,
            has_creds=True,
            has_refresh_token=refresh_token,
            access_token_valid=validation.get("valid", False),
            expiry_datetime=expiry_str,
            latency_ms=validation.get("latency_ms", 0.0),
            google_verified=validation.get("verified_email", False),
            error_message=validation.get("error")
        )

    def audit_all(self) -> None:
        """Audita todas as contas numeradas com tabela detalhada."""
        indexed = self.get_indexed_accounts()
        current_email = self.get_active_account_email()

        console.print(Panel(
            "[bold cyan]CENTRAL SOBERANA: AUDITORIA DAS 25 CONTAS GOOGLE AI PRO (JIO)[/bold cyan]\n"
            f"Total de Contas Indexadas: [bold green]{len(indexed)}[/bold green] | Conta Ativa na IDE: [bold yellow]{current_email}[/bold yellow]",
            border_style="cyan"
        ))

        table = Table(title="Índice Numerado de Contas Google AI Pro", header_style="bold magenta")
        table.add_column("Nº", justify="center", style="bold yellow")
        table.add_column("Status IDE", justify="center")
        table.add_column("E-mail Google (Jio)", style="bold")
        table.add_column("Perfil Chrome", justify="center", style="cyan")
        table.add_column("Token IDE", justify="center")
        table.add_column("Auto-Renew", justify="center")
        table.add_column("Validade", justify="center")
        table.add_column("Diagnóstico / Prontidão")

        for acc in indexed:
            status = self.inspect_account(acc, current_email)
            num_str = f"[{status.index:02d}]"
            active_badge = "[bold green]ATIVO[/bold green]" if status.is_active else "[dim]Inativo[/dim]"

            if status.has_creds:
                auth_badge = "[green]VALIDADO[/green]" if status.access_token_valid else "[yellow]EXPIRADO[/yellow]"
                renew_badge = "[green]SIM[/green]" if status.has_refresh_token else "[red]NÃO[/red]"
                exp = status.expiry_datetime or "N/A"
                diag = "[green]Pronto p/ Rotação[/green]" if status.access_token_valid else "[yellow]Requer Refresh[/yellow]"
            else:
                auth_badge = "[dim]Pendente[/dim]"
                renew_badge = "[dim]-[/dim]"
                exp = "-"
                diag = "[blue]Aguardando 1º Login[/blue]"

            table.add_row(num_str, active_badge, status.email, status.chrome_profile, auth_badge, renew_badge, exp, diag)

        console.print(table)

    def switch_account(self, identifier: str) -> bool:
        """Alterna a conta ativa do Antigravity usando o número [1..25] ou e-mail."""
        acc = self.find_account(identifier)
        if not acc:
            console.print(f"[red]Erro: Conta '{identifier}' não encontrada no índice numerado.[/red]")
            return False

        profile_dir = PROFILES_DIR / acc["dir_name"]
        creds_file = profile_dir / "oauth_creds.json"
        if not creds_file.exists():
            console.print(Panel(
                f"[yellow]CONTA [{acc['index']:02d}] ({acc['email']}) AINDA NÃO POSSUI CREDENCIAIS GRAVADAS![/yellow]\n"
                f"1. Abra o navegador com: [bold]gemini-hub-auth browser {acc['index']}[/bold]\n"
                f"2. Na IDE, clique em 'Sign in with Google'.\n"
                f"3. Após logar, execute: [bold]gemini-hub-auth save {acc['index']}[/bold] para fixar neste slot.",
                border_style="yellow"
            ))
            return False

        # Backup da conta atual antes da troca
        current_email = self.get_active_account_email()
        if current_email != "desconhecido" and CREDS_FILE.exists():
            curr_acc = self.find_account(current_email)
            if curr_acc:
                curr_dir = PROFILES_DIR / curr_acc["dir_name"]
                shutil.copy2(CREDS_FILE, curr_dir / "oauth_creds.json")
                if ACCOUNTS_FILE.exists():
                    shutil.copy2(ACCOUNTS_FILE, curr_dir / "google_accounts.json")

        # Aplica as credenciais selecionadas
        shutil.copy2(creds_file, CREDS_FILE)
        if (profile_dir / "google_accounts.json").exists():
            shutil.copy2(profile_dir / "google_accounts.json", ACCOUNTS_FILE)
        else:
            with open(ACCOUNTS_FILE, "w", encoding="utf-8") as f:
                json.dump({"active": acc["email"], "old": []}, f, indent=2)

        console.print(Panel(
            f"[bold green]CONTA ALTERNADA COM SUCESSO![/bold green]\n"
            f"Slot Ativo: [bold yellow][{acc['index']:02d}][/bold yellow]\n"
            f"E-mail: [cyan]{acc['email']}[/cyan]\n"
            f"Perfil Chrome: {acc['chrome_profile']}\n\n"
            f"[yellow]Próximo Passo na IDE:[/yellow] Pressione [bold]Ctrl+Shift+P[/bold] -> [bold]Developer: Reload Window[/bold]\n"
            f"para que os modelos do Gemini Pro assumam a nova conta imediatamente.",
            border_style="green"
        ))
        return True

    def save_account_to_slot(self, identifier: Optional[str] = None) -> bool:
        """Salva a conta atualmente autenticada na IDE no slot numerado especificado."""
        if not CREDS_FILE.exists():
            console.print("[red]Erro: oauth_creds.json não existe em ~/.gemini/. Faça login primeiro.[/red]")
            return False

        # Se não especificou, tenta achar pelo email ativo
        active_email = self.get_active_account_email()
        target_id = identifier if identifier else active_email

        acc = self.find_account(target_id)
        if not acc:
            console.print(f"[red]Conta '{target_id}' não localizada no índice numerado. Use um número de 1 a 25.[/red]")
            return False

        target_dir = PROFILES_DIR / acc["dir_name"]
        target_dir.mkdir(parents=True, exist_ok=True)

        shutil.copy2(CREDS_FILE, target_dir / "oauth_creds.json")
        if ACCOUNTS_FILE.exists():
            shutil.copy2(ACCOUNTS_FILE, target_dir / "google_accounts.json")

        console.print(Panel(
            f"[bold green]CREDENCIAIS SALVAS COM SUCESSO NO SLOT [{acc['index']:02d}]![/bold green]\n"
            f"E-mail: [cyan]{acc['email']}[/cyan]\n"
            f"Perfil Chrome: {acc['chrome_profile']}\n"
            f"Destino: {target_dir}",
            border_style="green"
        ))
        return True

    def launch_chrome_profile(self, identifier: str) -> None:
        """Abre o Google Chrome no perfil numerado exato daquela conta."""
        acc = self.find_account(identifier)
        if not acc:
            console.print(f"[red]Erro: Conta '{identifier}' não encontrada no índice numerado.[/red]")
            return

        chrome_prof = acc["chrome_profile"]
        chrome_bin = "/home/doido/.local/bin/google-chrome"
        if not os.path.exists(chrome_bin):
            chrome_bin = shutil.which("google-chrome") or "google-chrome"

        cmd = [
            chrome_bin,
            f"--profile-directory={chrome_prof}",
            "https://myaccount.google.com/"
        ]

        console.print(Panel(
            f"[bold cyan]ABRINDO GOOGLE CHROME NO SLOT [{acc['index']:02d}][/bold cyan]\n"
            f"E-mail: [yellow]{acc['email']}[/yellow]\n"
            f"Perfil do Chrome: [bold green]{chrome_prof}[/bold green]\n"
            f"[dim]A sessão do Google desta conta já está isolada e protegida contra colisões de cookie.[/dim]",
            border_style="cyan"
        ))
        subprocess.Popen(cmd, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)


def main() -> None:
    parser = argparse.ArgumentParser(description="Central Soberana: Gestão Numerada de Contas Google AI Pro")
    subparsers = parser.add_subparsers(dest="command")

    subparsers.add_parser("audit", help="Audita todas as contas numeradas")
    subparsers.add_parser("list", help="Lista todas as contas numeradas")

    switch_parser = subparsers.add_parser("switch", help="Alterna a conta ativa pelo número ou e-mail")
    switch_parser.add_argument("identifier", help="Número da conta [1..25] ou e-mail")

    save_parser = subparsers.add_parser("save", help="Salva a conta ativa no slot numerado")
    save_parser.add_argument("identifier", nargs="?", default=None, help="Número da conta [1..25] ou e-mail")

    browser_parser = subparsers.add_parser("browser", help="Abre o Chrome no perfil da conta numerada")
    browser_parser.add_argument("identifier", help="Número da conta [1..25] ou e-mail")

    args = parser.parse_args()
    mgr = GeminiAccountManager()

    if args.command in ("audit", "list") or not args.command:
        mgr.audit_all()
    elif args.command == "switch":
        mgr.switch_account(args.identifier)
    elif args.command == "save":
        mgr.save_account_to_slot(args.identifier)
    elif args.command == "browser":
        mgr.launch_chrome_profile(args.identifier)
    else:
        parser.print_help()


if __name__ == "__main__":
    main()
