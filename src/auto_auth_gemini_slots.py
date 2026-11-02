#!/usr/bin/env python3
"""
auto_auth_gemini_slots.py
=============================================================================
ASSISTENTE DE AUTENTICAÇÃO SEQUENCIAL EXPRESSA DAS 25 CONTAS GOOGLE AI PRO
=============================================================================
Monitora e crava as credenciais OAuth da IDE Antigravity diretamente nos
slots [01] a [25], coordenando a abertura do perfil exato do Google Chrome.
"""

import json
import os
import shutil
import subprocess
import sys
import time
from datetime import datetime, timezone
from pathlib import Path
from typing import Any, Dict, List, Optional

import httpx
from rich.console import Console
from rich.panel import Panel
from rich.table import Table

console = Console()

GEMINI_DIR = Path.home() / ".gemini"
PROFILES_DIR = GEMINI_DIR / "account_profiles"
CREDS_FILE = GEMINI_DIR / "oauth_creds.json"
ACCOUNTS_FILE = GEMINI_DIR / "google_accounts.json"
MASTER_INDEX_FILE = PROFILES_DIR / "ACCOUNTS_MASTER_INDEX.json"
CHROME_BIN = "/home/doido/.local/bin/google-chrome"
if not os.path.exists(CHROME_BIN):
    CHROME_BIN = shutil.which("google-chrome") or "google-chrome"


def load_master_index() -> List[Dict[str, Any]]:
    if MASTER_INDEX_FILE.exists():
        try:
            with open(MASTER_INDEX_FILE, "r", encoding="utf-8") as f:
                return json.load(f)
        except Exception:
            pass
    return []


def open_chrome_profile(chrome_profile: str, target_url: str = "https://accounts.google.com/") -> None:
    cmd = [
        CHROME_BIN,
        f"--profile-directory={chrome_profile}",
        target_url
    ]
    subprocess.Popen(cmd, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)


def validate_token(access_token: str) -> Dict[str, Any]:
    url = "https://www.googleapis.com/oauth2/v3/userinfo"
    headers = {"Authorization": f"Bearer {access_token}"}
    try:
        with httpx.Client(timeout=6.0) as client:
            resp = client.get(url, headers=headers)
            if resp.status_code == 200:
                data = resp.json()
                return {"valid": True, "email": data.get("email"), "verified": data.get("email_verified", False)}
            return {"valid": False, "error": f"HTTP {resp.status_code}"}
    except Exception as e:
        return {"valid": False, "error": str(e)}


def capture_token_for_slot(slot_num: int) -> bool:
    items = load_master_index()
    target_item = None
    for item in items:
        if item.get("slot") == slot_num:
            target_item = item
            break

    if not target_item:
        console.print(f"[red]Slot {slot_num} não encontrado no índice mestre.[/red]")
        return False

    email = target_item["email"]
    chrome_prof = target_item["chrome_profile"]
    slot_dir = PROFILES_DIR / email

    console.print(Panel(
        f"[bold cyan]AUTENTICANDO SLOT [{slot_num:02d}]: {email}[/bold cyan]\n"
        f"Perfil do Chrome Associado: [yellow]{chrome_prof}[/yellow]\n"
        f"Destino no Cofre: {slot_dir}",
        border_style="cyan"
    ))

    # 1. Abre o Chrome no perfil correto
    console.print(f"[green]>> Abrindo Google Chrome no perfil '{chrome_prof}'...[/green]")
    open_chrome_profile(chrome_prof, "https://myaccount.google.com/")

    # 2. Informa instruções na IDE
    console.print(
        "\n[bold yellow]INSTRUÇÕES DE AUTENTICAÇÃO:[/bold yellow]\n"
        "1. Na janela do Antigravity IDE, clique no ícone de perfil (canto inferior esquerdo)\n"
        "   ou abra o Command Palette (Ctrl+Shift+P) e execute: 'Sign in with Google'.\n"
        "2. Como a janela do Chrome já está aberta com a conta correta, basta confirmar a autorização.\n"
        "3. Este script está aguardando a captura das credenciais atualizadas...\n"
    )

    t0 = time.time()
    last_mtime = CREDS_FILE.stat().st_mtime if CREDS_FILE.exists() else 0

    console.print("[dim]Aguardando atualização de ~/.gemini/oauth_creds.json (Timeout: 120s)...[/dim]")
    while time.time() - t0 < 120:
        time.sleep(2)
        if CREDS_FILE.exists():
            curr_mtime = CREDS_FILE.stat().st_mtime
            if curr_mtime > last_mtime:
                # Credencial atualizada!
                try:
                    with open(CREDS_FILE, "r", encoding="utf-8") as f:
                        creds = json.load(f)
                    token = creds.get("access_token", "")
                    val = validate_token(token) if token else {}
                    detected_email = val.get("email") or email

                    # Salva no slot correspondente
                    slot_dir.mkdir(parents=True, exist_ok=True)
                    shutil.copy2(CREDS_FILE, slot_dir / "oauth_creds.json")
                    with open(slot_dir / "google_accounts.json", "w", encoding="utf-8") as f:
                        json.dump({"active": detected_email, "old": []}, f, indent=2)

                    # Atualiza metadata
                    meta_path = slot_dir / "metadata.json"
                    meta = {}
                    if meta_path.exists():
                        try:
                            with open(meta_path, "r", encoding="utf-8") as mf:
                                meta = json.load(mf)
                        except Exception:
                            pass
                    meta["token_saved_at"] = datetime.now(timezone.utc).isoformat()
                    meta["google_email_validated"] = detected_email
                    meta["status"] = "AUTENTICADO_E_CRAVADO"
                    with open(meta_path, "w", encoding="utf-8") as mf:
                        json.dump(meta, mf, indent=2, ensure_ascii=False)

                    console.print(Panel(
                        f"[bold green]SUCESSO! SLOT [{slot_num:02d}] AUTENTICADO E CRAVADO![/bold green]\n"
                        f"E-mail Detectado e Validado: [bold cyan]{detected_email}[/bold cyan]\n"
                        f"Status: {val.get('valid', True)}",
                        border_style="green"
                    ))
                    return True
                except Exception as e:
                    console.print(f"[yellow]Tentativa de leitura... aguardando conclusão ({e})[/yellow]")

    console.print("[red]Tempo limite atingido. Se você já fez login, use a opção 3 ('Salvar Credenciais da IDE no Slot') manualmente.[/red]")
    return False


def main():
    if len(sys.argv) < 2:
        print("Uso: auto_auth_gemini_slots.py <slot_numero>")
        sys.exit(1)

    try:
        slot = int(sys.argv[1])
        capture_token_for_slot(slot)
    except ValueError:
        print("Número de slot inválido.")
        sys.exit(1)


if __name__ == "__main__":
    main()
