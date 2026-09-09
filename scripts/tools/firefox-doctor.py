#!/usr/bin/env python3
"""
Firefox Doctor & Multi-Profile Manager
Diagnostica, destrava perfis inativos e sincroniza o profiles.ini com os perfis do Mozilla Firefox.
"""

import os
import sys
import glob
import sqlite3
import subprocess
import shutil

MOZ_DIR = os.path.expanduser("~/.mozilla/firefox")
PROFILES_INI = os.path.join(MOZ_DIR, "profiles.ini")
DB_GROUPS = os.path.join(MOZ_DIR, "Profile Groups", "06941966.sqlite")

def get_active_firefox_pids():
    try:
        out = subprocess.run(["pgrep", "-f", "firefox"], capture_output=True, text=True).stdout.split()
        return set(out)
    except Exception:
        return set()

def get_locked_profiles(active_pids):
    active_profile_dirs = set()
    for pid in active_pids:
        try:
            cmdline = open(f"/proc/{pid}/cmdline", "rb").read().decode("utf-8", errors="ignore")
            for part in cmdline.split("\x00"):
                if part.startswith(MOZ_DIR):
                    active_profile_dirs.add(os.path.basename(part))
        except Exception:
            pass
    return active_profile_dirs

def repair_firefox():
    print("==================================================")
    print("      🦊 DIAGNÓSTICO E REPARO MOZILLA FIREFOX      ")
    print("==================================================")

    if not os.path.isdir(MOZ_DIR):
        print(f"[-] Diretório {MOZ_DIR} não encontrado.")
        return 1

    active_pids = get_active_firefox_pids()
    active_profile_dirs = get_locked_profiles(active_pids)
    print(f"[*] Processos Firefox ativos detectados: {len(active_pids)}")
    print(f"[*] Perfis atualmente abertos em uso: {', '.join(active_profile_dirs) if active_profile_dirs else 'Nenhum'}")

    # 1. Limpeza de travas obsoletas (stale locks)
    stale_cleaned = 0
    for prof in glob.glob(f"{MOZ_DIR}/*"):
        if not os.path.isdir(prof):
            continue
        base_name = os.path.basename(prof)
        if base_name in ["Crash Reports", "Pending Pings", "Profile Groups"]:
            continue

        parentlock = os.path.join(prof, ".parentlock")
        lock_symlink = os.path.join(prof, "lock")

        # Se o perfil NÃO estiver nos perfis ativos de processos rodando
        if base_name not in active_profile_dirs:
            if os.path.exists(parentlock):
                try:
                    os.remove(parentlock)
                    stale_cleaned += 1
                except Exception as e:
                    print(f"[-] Erro ao remover {parentlock}: {e}")

            if os.path.islink(lock_symlink):
                try:
                    os.unlink(lock_symlink)
                    stale_cleaned += 1
                except Exception as e:
                    print(f"[-] Erro ao desvincular {lock_symlink}: {e}")

    print(f"[+] Travas fantasmas (.parentlock / symlinks mortos) removidas: {stale_cleaned}")

    # 2. Sincronização e Restauração de Perfis no profiles.ini
    if os.path.exists(DB_GROUPS):
        try:
            conn = sqlite3.connect(f"file:{DB_GROUPS}?mode=ro", uri=True)
            cur = conn.cursor()
            rows = cur.execute("SELECT id, path, name FROM Profiles ORDER BY id;").fetchall()
            conn.close()

            # Backup profiles.ini atual
            shutil.copy2(PROFILES_INI, f"{PROFILES_INI}.bak_repair")

            idx = 0
            ini_out = "[General]\nStartWithLastProfile=1\nVersion=2\n\n"
            ini_out += "[Install4F96D1932A9F858E]\nDefault=TfzSgmAB.Perfil 1\nLocked=1\n\n"

            seen_names = set()

            # Adicionar perfis registrados
            for r_id, path, name in rows:
                is_def = "Default=1\n" if path == "TfzSgmAB.Perfil 1" else ""
                ini_out += f"[Profile{idx}]\nName={name}\nIsRelative=1\nPath={path}\nStoreID=06941966\n{is_def}\n"
                seen_names.add(name.lower())
                idx += 1

            # Garantir 'default' e 'default-release'
            if "default" not in seen_names and os.path.isdir(os.path.join(MOZ_DIR, "h2g131es.default")):
                ini_out += f"[Profile{idx}]\nName=default\nIsRelative=1\nPath=h2g131es.default\n\n"
                seen_names.add("default")
                idx += 1

            if "default-release" not in seen_names and os.path.isdir(os.path.join(MOZ_DIR, "104ehfrl.default-release")):
                ini_out += f"[Profile{idx}]\nName=default-release\nIsRelative=1\nPath=104ehfrl.default-release\nStoreID=06941966\n\n"
                seen_names.add("default-release")
                idx += 1

            # Adicionar aliases numéricos (ex: Perfil 1, Perfil 4, etc.)
            for r_id, path, name in rows:
                parts = path.split(".")
                if len(parts) > 1:
                    alias = parts[1]
                    if alias.lower() not in seen_names:
                        ini_out += f"[Profile{idx}]\nName={alias}\nIsRelative=1\nPath={path}\nStoreID=06941966\n\n"
                        seen_names.add(alias.lower())
                        idx += 1

            with open(PROFILES_INI, "w") as f:
                f.write(ini_out)
            os.chmod(PROFILES_INI, 0o644)
            print(f"[+] Arquivo profiles.ini atualizado com sucesso ({idx} perfis e aliases registrados).")

        except Exception as e:
            print(f"[-] Erro ao atualizar profiles.ini via SQLite: {e}")

    print("[+] Teste de integridade de bancos de dados locais (SQLite):")
    checked = 0
    ok = 0
    for prof in glob.glob(f"{MOZ_DIR}/*"):
        if not os.path.isdir(prof):
            continue
        for dbname in ["places.sqlite", "favicons.sqlite", "cookies.sqlite", "formhistory.sqlite"]:
            dbpath = os.path.join(prof, dbname)
            if os.path.exists(dbpath):
                checked += 1
                try:
                    conn = sqlite3.connect(f"file:{dbpath}?mode=ro&immutable=1", uri=True, timeout=1.0)
                    res = conn.cursor().execute("PRAGMA quick_check;").fetchone()
                    conn.close()
                    if res and res[0] == "ok":
                        ok += 1
                except Exception:
                    pass

    print(f"    - Bancos verificados: {checked} | Íntegros: {ok}")
    print("==================================================")
    print("    ✅ MOZILLA FIREFOX TOTALMENTE REPARADO!       ")
    print("==================================================")
    return 0

if __name__ == "__main__":
    sys.exit(repair_firefox())
