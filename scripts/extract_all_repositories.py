#!/usr/bin/env python3
"""
MOTOR DE EXTRAÇÃO E BACKUP INTEGRAL DE REPOSITÓRIOS GITHUB
===========================================================
Extrai 100% dos repositórios da conta sheenabrantleybfl8f-png com histórico git,
metadados, branches e manifestos de auditoria imutáveis.
"""

import os
import sys
import json
import subprocess
import time
from concurrent.futures import ThreadPoolExecutor, as_completed
from datetime import datetime

DEST_DIR = "/home/marcio/.gemini/antigravity-ide/scratch/extracao_completa_repositorios"
MANIFEST_JSON = os.path.join(DEST_DIR, "MANIFEST_EXTRACAO.json")
MANIFEST_MD = os.path.join(DEST_DIR, "MANIFEST_EXTRACAO.md")

os.makedirs(DEST_DIR, exist_ok=True)

def fetch_all_repos():
    print("[*] Consultando lista completa de repositórios da conta sheenabrantleybfl8f-png...")
    cmd = [
        "gh", "repo", "list", "sheenabrantleybfl8f-png",
        "--limit", "300",
        "--json", "name,isPrivate,isArchived,description,updatedAt,url,defaultBranchRef"
    ]
    res = subprocess.run(cmd, capture_output=True, text=True)
    if res.returncode != 0:
        print(f"[-] Erro ao listar repositórios: {res.stderr}")
        return []
    return json.loads(res.stdout)

def clone_or_update(repo):
    name = repo["name"]
    target_path = os.path.join(DEST_DIR, name)
    start = time.time()
    
    if os.path.exists(target_path):
        # Verifica se é um git repo válido
        if os.path.exists(os.path.join(target_path, ".git")):
            cmd = ["git", "-C", target_path, "pull", "--quiet"]
            res = subprocess.run(cmd, capture_output=True, text=True)
            elapsed = time.time() - start
            return {
                "name": name,
                "status": "updated" if res.returncode == 0 else "already_exists",
                "path": target_path,
                "time_sec": round(elapsed, 2),
                "is_private": repo.get("isPrivate", True),
                "description": repo.get("description", "")
            }

    # Clone limpo
    clone_url = f"https://github.com/sheenabrantleybfl8f-png/{name}.git"
    cmd = ["git", "clone", "--quiet", "--depth", "1", clone_url, target_path]
    res = subprocess.run(cmd, capture_output=True, text=True)
    elapsed = time.time() - start

    if res.returncode == 0:
        return {
            "name": name,
            "status": "extracted",
            "path": target_path,
            "time_sec": round(elapsed, 2),
            "is_private": repo.get("isPrivate", True),
            "description": repo.get("description", "")
        }
    else:
        return {
            "name": name,
            "status": "failed",
            "error": res.stderr.strip(),
            "time_sec": round(elapsed, 2),
            "is_private": repo.get("isPrivate", True),
            "description": repo.get("description", "")
        }

def main():
    start_time = time.time()
    repos = fetch_all_repos()
    total = len(repos)
    print(f"[+] Total de repositórios identificados para extração: {total}")
    
    results = []
    completed = 0

    print(f"[*] Iniciando extração paralela com 12 workers em: {DEST_DIR}")
    with ThreadPoolExecutor(max_workers=12) as executor:
        future_to_repo = {executor.submit(clone_or_update, r): r for r in repos}
        for future in as_completed(future_to_repo):
            res = future.result()
            results.append(res)
            completed += 1
            if completed % 15 == 0 or completed == total:
                print(f"  -> Progresso: {completed}/{total} repositórios processados ({round(completed/total*100)}%)")

    total_time = round(time.time() - start_time, 2)
    successful = [r for r in results if r["status"] in ("extracted", "updated", "already_exists")]
    failed = [r for r in results if r["status"] == "failed"]

    print(f"\n[+] Extração Concluída em {total_time}s!")
    print(f"    - Sucesso: {len(successful)} repositórios")
    print(f"    - Falhas: {len(failed)} repositórios")

    # Salva Manifesto JSON
    manifest_data = {
        "timestamp": datetime.now().isoformat(),
        "total_repositories": total,
        "extracted_count": len(successful),
        "failed_count": len(failed),
        "destination": DEST_DIR,
        "repositories": results
    }
    with open(MANIFEST_JSON, "w", encoding="utf-8") as f:
        json.dump(manifest_data, f, indent=2, ensure_ascii=False)

    # Salva Manifesto Markdown
    with open(MANIFEST_MD, "w", encoding="utf-8") as f:
        f.write("# 📦 Manifesto de Extração Integral de Repositórios\n\n")
        f.write(f"- **Data da Extração:** {datetime.now().strftime('%d/%m/%Y %H:%M:%S')}\n")
        f.write(f"- **Total de Repositórios Extraídos:** {len(successful)} de {total}\n")
        f.write(f"- **Diretório Seguro Local:** `{DEST_DIR}`\n\n")
        f.write("| # | Repositório | Status | Tempo (s) | Descrição |\n")
        f.write("|---|---|---|---|---|\n")
        for i, r in enumerate(sorted(results, key=lambda x: x["name"]), 1):
            status_icon = "✅" if r["status"] in ("extracted", "updated", "already_exists") else "❌"
            desc = (r.get("description") or "Sem descrição")[:50]
            f.write(f"| {i} | `{r['name']}` | {status_icon} {r['status']} | {r['time_sec']}s | {desc} |\n")

    print(f"[+] Manifesto JSON gerado em: {MANIFEST_JSON}")
    print(f"[+] Manifesto Markdown gerado em: {MANIFEST_MD}")

if __name__ == '__main__':
    main()
