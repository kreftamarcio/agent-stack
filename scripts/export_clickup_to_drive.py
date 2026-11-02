#!/usr/bin/env python3
"""
CLICKUP TO GOOGLE DRIVE (MKFGEMINI) FULL MIGRATION & EXPORT ENGINE
==================================================================
Extrai tudo do ClickUp Workspace 90182843468 (Q1 Digital)
Estrutura:
 - Tarefas (JSON + Markdown individual)
 - Docs e Visões (JSON + Markdown)
 - Threads do Brain e Chat (JSON + Markdown de conversação)
 - Estrutura de Pastas e Listas
Gera pacote pronto para upload no Google Drive mkfgemini
"""

import os
import sys
import json
import time
import ssl
import urllib.request
from pathlib import Path

WORKSPACE_ROOT = Path("/home/doido/05_meu_hub_privado/ai-engineer-skills-hub")
EXPORT_DIR = WORKSPACE_ROOT / "exports/clickup_migration_mkfgemini"
CLICKUP_API_KEY = os.getenv("CLICKUP_API_KEY", "")
WORKSPACE_ID = "90182843468"

ctx = ssl.create_default_context()

def get(endpoint: str) -> dict:
    url = f"https://api.clickup.com/api/v2{endpoint}"
    req = urllib.request.Request(url, headers={"Authorization": CLICKUP_API_KEY})
    with urllib.request.urlopen(req, context=ctx) as r:
        return json.loads(r.read().decode("utf-8"))

def main():
    print("=" * 80)
    print("⚡ EXTRAÇÃO TOTAL DO CLICKUP PARA MIGRAÇÃO GOOGLE DRIVE (MKFGEMINI)")
    print("=" * 80)
    
    EXPORT_DIR.mkdir(parents=True, exist_ok=True)
    (EXPORT_DIR / "tasks").mkdir(exist_ok=True)
    (EXPORT_DIR / "docs").mkdir(exist_ok=True)
    (EXPORT_DIR / "chat_brain").mkdir(exist_ok=True)
    
    # 1. Informações do Workspace e Usuário
    print("\n==> [1/4] EXPORTANDO METADADOS DO WORKSPACE & USUÁRIO...")
    user = get("/user").get("user", {})
    team = get("/team").get("teams", [])[0]
    spaces = get(f"/team/{WORKSPACE_ID}/space").get("spaces", [])
    
    meta = {
        "export_timestamp": time.strftime("%Y-%m-%d %H:%M:%S UTC", time.gmtime()),
        "user": user,
        "team": team,
        "spaces": spaces
    }
    (EXPORT_DIR / "workspace_metadata.json").write_text(json.dumps(meta, indent=2, ensure_ascii=False))
    print(f"  ✓ Metadados salvos em {EXPORT_DIR / 'workspace_metadata.json'}")
    
    # 2. Tarefas e Listas
    print("\n==> [2/4] EXPORTANDO TODAS AS TAREFAS E LISTAS...")
    all_tasks = get(f"/team/{WORKSPACE_ID}/task?include_closed=true").get("tasks", [])
    (EXPORT_DIR / "all_tasks_raw.json").write_text(json.dumps(all_tasks, indent=2, ensure_ascii=False))
    
    summary_md = ["# 📋 CLICKUP EXPORT: TAREFAS DO WORKSPACE Q1 DIGITAL\n"]
    summary_md.append(f"**Data:** {time.strftime('%Y-%m-%d %H:%M:%S')}\n")
    summary_md.append(f"**Total de Tarefas:** {len(all_tasks)}\n\n---\n")
    
    for t in all_tasks:
        tid = t["id"]
        tname = t["name"]
        status = t["status"]["status"]
        turl = t["url"]
        desc = t.get("description", "Sem descrição")
        
        # Obter comentários da tarefa
        try:
            t_comments = get(f"/task/{tid}/comment").get("comments", [])
        except Exception:
            t_comments = []
            
        task_data = {
            "task": t,
            "comments": t_comments
        }
        (EXPORT_DIR / f"tasks/task_{tid}.json").write_text(json.dumps(task_data, indent=2, ensure_ascii=False))
        
        # Markdown legível por humanos
        t_md = f"""# [{tname}]({turl})
- **ID:** `{tid}`
- **Status:** `{status}`
- **Criada em:** {t.get('date_created')}
- **Atualizada em:** {t.get('date_updated')}
- **Lista:** {t.get('list', {}).get('name')} (ID: `{t.get('list', {}).get('id')}`)

## Descrição
{desc}

## Comentários ({len(t_comments)})
"""
        for c in t_comments:
            c_user = c.get("user", {}).get("username", "Anônimo")
            c_text = c.get("comment_text", "")
            t_md += f"\n### De: {c_user}\n{c_text}\n"
            
        (EXPORT_DIR / f"tasks/task_{tid}.md").write_text(t_md, encoding="utf-8")
        summary_md.append(f"- [{tname}]({turl}) — *Status: {status}* (Arquivo: `tasks/task_{tid}.md`)")
        print(f"  ✓ Tarefa exportada: [{tname}]({turl})")
        
    (EXPORT_DIR / "TAREFAS_SUMARIO.md").write_text("\n".join(summary_md), encoding="utf-8")
    
    # 3. Visões e Documentos
    print("\n==> [3/4] EXPORTANDO VIEWS E DOCUMENTOS...")
    views_team = get(f"/team/{WORKSPACE_ID}/view").get("views", [])
    for v in views_team:
        vid = v["id"]
        vname = v["name"]
        vtype = v["type"]
        v_data = {"view": v}
        (EXPORT_DIR / f"docs/view_{vid}.json").write_text(json.dumps(v_data, indent=2, ensure_ascii=False))
        print(f"  ✓ View exportada: {vname} (ID: {vid}, Tipo: {vtype})")
        
    # 4. Histórico Completo de Chat / Threads do Brain (View 2kzn1z2c-2378)
    print("\n==> [4/4] EXPORTANDO HISTÓRICO DE CHAT E THREADS DO BRAIN...")
    brain_comments = get("/view/2kzn1z2c-2378/comment").get("comments", [])
    (EXPORT_DIR / "chat_brain/all_brain_comments_raw.json").write_text(json.dumps(brain_comments, indent=2, ensure_ascii=False))
    
    brain_md = ["# 🧠 CLICKUP BRAIN: HISTÓRICO COMPLETO DE PROMPTS E CONVERSAS\n"]
    brain_md.append(f"**Total de Mensagens:** {len(brain_comments)}\n\n---\n")
    
    for c in brain_comments:
        cid = c["id"]
        c_user = c.get("user", {}).get("username", "Q1 Digital")
        c_text = c.get("comment_text", "")
        c_replies = c.get("reply_count", 0)
        c_date = c.get("date")
        
        brain_md.append(f"## Mensagem `{cid}` ({c_user}) — Respostas: {c_replies}")
        brain_md.append(f"```\n{c_text.strip()}\n```\n")
        
    (EXPORT_DIR / "chat_brain/HISTORICO_BRAIN_AI.md").write_text("\n".join(brain_md), encoding="utf-8")
    print(f"  ✓ {len(brain_comments)} conversas/prompts do Brain salvas em `chat_brain/HISTORICO_BRAIN_AI.md`")
    
    # Gerar Manifesto do Pacote
    total_files = list(EXPORT_DIR.rglob("*.*"))
    print(f"\n[+] Pacote de Migração gerado com sucesso: {len(total_files)} arquivos em {EXPORT_DIR}")

if __name__ == "__main__":
    main()

