#!/usr/bin/env python3
"""
gemini_accounts.py: Gerenciador de Múltiplas Contas do Google AI Pro para Antigravity IDE.
Permite salvar credenciais ativas, listar perfis e alternar contas sem conflitos de OAuth.
"""

import sys
import os
import json
import shutil
import argparse
from datetime import datetime
from pathlib import Path

GEMINI_DIR = Path.home() / ".gemini"
PROFILES_DIR = GEMINI_DIR / "account_profiles"
CREDS_FILE = GEMINI_DIR / "oauth_creds.json"
ACCOUNTS_FILE = GEMINI_DIR / "google_accounts.json"

PROFILES_DIR.mkdir(parents=True, exist_ok=True)

def get_current_account():
    email = "desconhecido"
    if ACCOUNTS_FILE.exists():
        try:
            with open(ACCOUNTS_FILE, "r", encoding="utf-8") as f:
                data = json.load(f)
                email = data.get("active", "desconhecido")
        except Exception:
            pass
    return email

def get_token_info():
    if not CREDS_FILE.exists():
        return None
    try:
        with open(CREDS_FILE, "r", encoding="utf-8") as f:
            creds = json.load(f)
            expiry_ms = creds.get("expiry_date")
            has_refresh = bool(creds.get("refresh_token"))
            expiry_str = "N/A"
            if expiry_ms:
                expiry_dt = datetime.fromtimestamp(expiry_ms / 1000.0)
                expiry_str = expiry_dt.strftime("%Y-%m-%d %H:%M:%S")
            return {
                "has_refresh": has_refresh,
                "expiry": expiry_str,
                "token_type": creds.get("token_type", "Bearer")
            }
    except Exception as e:
        return {"error": str(e)}

def save_profile(alias=None):
    if not CREDS_FILE.exists():
        print("[-] Erro: Arquivo oauth_creds.json não encontrado. Faça login primeiro na IDE.")
        sys.exit(1)

    current_email = get_current_account()
    target_name = alias if alias else current_email
    if not target_name or target_name == "desconhecido":
        print("[-] Erro: Não foi possível determinar o e-mail da conta ativa. Especifique um nome/alias:")
        print("    python3 gemini_accounts.py save <alias_ou_email>")
        sys.exit(1)

    profile_path = PROFILES_DIR / target_name
    profile_path.mkdir(parents=True, exist_ok=True)

    shutil.copy2(CREDS_FILE, profile_path / "oauth_creds.json")
    if ACCOUNTS_FILE.exists():
        shutil.copy2(ACCOUNTS_FILE, profile_path / "google_accounts.json")

    print(f"[+] Perfil '{target_name}' salvo com sucesso em:")
    print(f"    {profile_path}")

def list_profiles():
    current_email = get_current_account()
    info = get_token_info()

    print("==================================================")
    print("  GERENCIADOR DE CONTAS GOOGLE AI PRO (ANTIGRAVITY)")
    print("==================================================")
    print(f"Conta Ativa na IDE: {current_email}")
    if info:
        print(f"Token Refresh Presente: {'Sim' if info.get('has_refresh') else 'Não'}")
        print(f"Expiração do Acesso Atual: {info.get('expiry')}")
    print("--------------------------------------------------")
    print("Perfis Salvos:")

    profiles = sorted([p.name for p in PROFILES_DIR.iterdir() if p.is_dir()])
    if not profiles:
        print("  (Nenhum perfil salvo ainda. Use 'save' após logar cada conta)")
    else:
        for p in profiles:
            marker = " -> [ATIVO]" if p == current_email else ""
            print(f"  * {p}{marker}")
    print("==================================================")

def switch_profile(alias):
    profile_path = PROFILES_DIR / alias
    if not profile_path.exists() or not (profile_path / "oauth_creds.json").exists():
        print(f"[-] Erro: Perfil '{alias}' não encontrado em {PROFILES_DIR}")
        print("Perfis disponíveis:")
        for p in sorted([p.name for p in PROFILES_DIR.iterdir() if p.is_dir()]):
            print(f"  - {p}")
        sys.exit(1)

    # Backup da atual se existir
    current_email = get_current_account()
    if current_email != "desconhecido" and CREDS_FILE.exists():
        auto_backup = PROFILES_DIR / current_email
        auto_backup.mkdir(parents=True, exist_ok=True)
        shutil.copy2(CREDS_FILE, auto_backup / "oauth_creds.json")
        if ACCOUNTS_FILE.exists():
            shutil.copy2(ACCOUNTS_FILE, auto_backup / "google_accounts.json")

    # Copia as credenciais do perfil desejado
    shutil.copy2(profile_path / "oauth_creds.json", CREDS_FILE)
    if (profile_path / "google_accounts.json").exists():
        shutil.copy2(profile_path / "google_accounts.json", ACCOUNTS_FILE)
    else:
        with open(ACCOUNTS_FILE, "w", encoding="utf-8") as f:
            json.dump({"active": alias, "old": []}, f, indent=2)

    print(f"[+] Sucesso! Conta alternada para: {alias}")
    print("[!] Dica: Se a IDE estiver aberta, recarregue a janela (Ctrl+Shift+P -> 'Developer: Reload Window')")
    print("    para garantir que os tokens em memória sejam atualizados.")

def main():
    parser = argparse.ArgumentParser(description="Gerenciador de Múltiplas Contas Google AI Pro para Antigravity")
    subparsers = parser.add_subparsers(dest="command")

    save_parser = subparsers.add_parser("save", help="Salva a conta autenticada atual como um perfil")
    save_parser.add_argument("alias", nargs="?", default=None, help="Nome ou e-mail para identificar o perfil")

    subparsers.add_parser("list", help="Lista as contas e perfis salvos")

    switch_parser = subparsers.add_parser("switch", help="Alterna para uma conta salva")
    switch_parser.add_argument("alias", help="Nome ou e-mail do perfil para ativar")

    args = parser.parse_args()

    if args.command == "save":
        save_profile(args.alias)
    elif args.command == "list" or not args.command:
        list_profiles()
    elif args.command == "switch":
        switch_profile(args.alias)
    else:
        parser.print_help()

if __name__ == "__main__":
    main()
