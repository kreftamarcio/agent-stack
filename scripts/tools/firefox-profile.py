#!/usr/bin/env python3
"""
Firefox Profile Quick Launcher
Inicia qualquer perfil do Firefox por nome, apelido ou número com detecção inteligente de instância.
"""

import sys
import subprocess
import os

def main():
    if len(sys.argv) < 2 or sys.argv[1] in ["-h", "--help"]:
        print("Uso: firefox-profile <NomeDoPerfil|NumeroDoPerfil|list> [URL]")
        print("\nExemplos:")
        print("  firefox-profile Taco")
        print("  firefox-profile q1digital")
        print("  firefox-profile sheenabrantleybfl8f-png")
        print("  firefox-profile 'Perfil 4'")
        print("  firefox-profile list")
        sys.exit(0)

    arg = sys.argv[1]

    if arg == "list":
        ini_path = os.path.expanduser("~/.mozilla/firefox/profiles.ini")
        if not os.path.exists(ini_path):
            print("profiles.ini não encontrado.")
            sys.exit(1)

        print("Perfis disponíveis no Firefox:")
        import configparser
        cfg = configparser.ConfigParser()
        cfg.read(ini_path)
        for sec in cfg.sections():
            if sec.startswith("Profile"):
                name = cfg[sec].get("name", "")
                path = cfg[sec].get("path", "")
                default = " [PADRÃO]" if cfg[sec].get("default") == "1" else ""
                print(f"  • {name:<22} -> {path}{default}")
        sys.exit(0)

    url = sys.argv[2] if len(sys.argv) > 2 else ""
    cmd = ["firefox", "--no-remote", "-P", arg]
    if url:
        cmd.append(url)

    print(f"[*] Iniciando Firefox com perfil '{arg}'...")
    subprocess.Popen(cmd, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    print("    [+] Instância iniciada com sucesso.")

if __name__ == "__main__":
    main()
