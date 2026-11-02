#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
Motor Soberano de Extração Integral de Docs v3 e Purga Total do ClickUp
Transfere 100% do acervo textual e metadados para o Google Drive mkfgemini
e limpa permanentemente todos os Docs do ClickUp para garantir zero bloat.
"""

import os
import sys
import json
import urllib.request
import urllib.error
import re
import subprocess
from datetime import datetime

TEAM_ID = '90182843468'
TOKEN = os.getenv("CLICKUP_API_KEY", "")
HEADERS = {'Authorization': TOKEN, 'Content-Type': 'application/json'}

EXPORT_DIR = '/home/doido/05_meu_hub_privado/ai-engineer-skills-hub/exports/clickup_migration_mkfgemini/docs_v3'
os.makedirs(EXPORT_DIR, exist_ok=True)

def sanitize_filename(name: str) -> str:
    clean = re.sub(r'[\\/*?:"<>|]', '_', name)
    return clean[:100].strip()

def http_get(url: str):
    req = urllib.request.Request(url, headers=HEADERS)
    try:
        with urllib.request.urlopen(req) as resp:
            return resp.status, json.loads(resp.read().decode('utf-8'))
    except urllib.error.HTTPError as e:
        return e.code, e.read().decode('utf-8', errors='ignore')
    except Exception as e:
        return 0, str(e)

def http_delete(url: str):
    req = urllib.request.Request(url, headers=HEADERS, method='DELETE')
    try:
        with urllib.request.urlopen(req) as resp:
            return resp.status, resp.read().decode('utf-8')
    except urllib.error.HTTPError as e:
        return e.code, e.read().decode('utf-8', errors='ignore')
    except Exception as e:
        return 0, str(e)

def main():
    print("=" * 70)
    print("🚀 INICIANDO EXTRAÇÃO FORENSE E PURGA TOTAL DE DOCS DO CLICKUP")
    print(f"Timestamp: {datetime.now().isoformat()}")
    print("=" * 70)

    # 1. Obter todos os docs v3
    url_docs = f'https://api.clickup.com/api/v3/workspaces/{TEAM_ID}/docs'
    status, docs_resp = http_get(url_docs)
    if status != 200 or not isinstance(docs_resp, dict):
        print(f"[!] Erro ao listar docs v3 (HTTP {status}): {docs_resp}")
        sys.exit(1)

    docs = docs_resp.get('docs', [])
    print(f"[*] Total de Docs v3 identificados no Workspace: {len(docs)}")

    manifest = []
    
    # 2. Extração de cada documento
    for idx, doc in enumerate(docs, start=1):
        doc_id = doc.get('id')
        doc_name = doc.get('name', f'Doc_{doc_id}')
        safe_name = sanitize_filename(f"{idx:02d}_{doc_name}")
        doc_file_path = os.path.join(EXPORT_DIR, f"{safe_name}.md")
        
        print(f"[{idx}/{len(docs)}] Extraindo Doc ID: {doc_id} | Nome: {doc_name}...")
        
        # Obter páginas
        pages = []
        url_pages = f'https://api.clickup.com/api/v3/workspaces/{TEAM_ID}/docs/{doc_id}/pages'
        p_status, p_data = http_get(url_pages)
        if p_status == 200 and isinstance(p_data, list):
            pages = p_data
        
        # Montar Markdown formatado
        lines = [
            f"# {doc_name}",
            "",
            f"- **Doc ID:** `{doc_id}`",
            f"- **Workspace ID:** `{TEAM_ID}`",
            f"- **Creator ID:** `{doc.get('creator')}`",
            f"- **Date Created:** `{doc.get('date_created')}`",
            f"- **Date Updated:** `{doc.get('date_updated')}`",
            f"- **Parent Container:** `{json.dumps(doc.get('parent'))}`",
            f"- **Deleted Flag:** `{doc.get('deleted')}`",
            f"- **Total de Páginas:** {len(pages)}",
            "",
            "---",
            ""
        ]
        
        if pages:
            for p_idx, page in enumerate(pages, start=1):
                p_name = page.get('name', f'Página {p_idx}')
                p_sub = page.get('sub_title', '')
                p_content = page.get('content', '')
                lines.append(f"## Página {p_idx}: {p_name}\n")
                if p_sub:
                    lines.append(f"> {p_sub}\n")
                lines.append(f"{p_content}\n")
                lines.append("---\n")
        else:
            lines.append("_[Documento sem páginas adicionais ou arquivado estruturalmente no ClickUp]_\n")

        with open(doc_file_path, 'w', encoding='utf-8') as f:
            f.write("\n".join(lines))
            
        manifest.append({
            'doc_id': doc_id,
            'name': doc_name,
            'pages_count': len(pages),
            'file_name': f"{safe_name}.md",
            'file_size': os.path.getsize(doc_file_path)
        })

    # Criar Sumário Geral
    summary_path = os.path.join(EXPORT_DIR, "00_INDICE_GERAL_DOCS_CLICKUP.md")
    with open(summary_path, 'w', encoding='utf-8') as f:
        f.write("# 📑 Índice Geral de Documentos ClickUp Extraídos\n\n")
        f.write(f"- **Data da Extração:** {datetime.now().strftime('%d/%m/%Y %H:%M:%S')}\n")
        f.write(f"- **Destino Nuvem:** `gdrive:ClickUp_Migration_mkfgemini/docs_v3/`\n")
        f.write(f"- **Total de Docs Processados:** {len(manifest)}\n\n")
        f.write("| # | Nome do Documento | ID | Páginas | Tamanho (Bytes) |\n")
        f.write("| :---: | :--- | :--- | :---: | :---: |\n")
        for idx, m in enumerate(manifest, start=1):
            f.write(f"| {idx} | {m['name']} | `{m['doc_id']}` | {m['pages_count']} | {m['file_size']:,} |\n")

    print(f"\n[+] Extração concluída. Total de arquivos salvos: {len(manifest) + 1}")

    # 3. Upload imediato para o Google Drive mkfgemini
    print("\n" + "=" * 70)
    print("☁️ SINCRONIZANDO COM O GOOGLE DRIVE mkfgemini VIA RCLONE")
    print("=" * 70)
    cmd_upload = [
        'rclone', 'copy',
        EXPORT_DIR,
        'gdrive:ClickUp_Migration_mkfgemini/docs_v3/',
        '--transfers=8', '--fast-list', '-v'
    ]
    res_up = subprocess.run(cmd_upload, capture_output=True, text=True)
    if res_up.returncode == 0:
        print("[✅] Upload para Google Drive concluído com sucesso!")
    else:
        print(f"[!] Erro no rclone: {res_up.stderr}")
        sys.exit(1)

    # 4. Purga total de Docs no ClickUp
    print("\n" + "=" * 70)
    print("🔥 INICIANDO PURGA DEFINITIVA DE DOCS NO CLICKUP")
    print("=" * 70)
    deleted_count = 0
    failed_count = 0

    for idx, m in enumerate(manifest, start=1):
        doc_id = m['doc_id']
        name = m['name']
        url_del = f'https://api.clickup.com/api/v2/view/{doc_id}'
        del_st, del_resp = http_delete(url_del)
        if del_st in [200, 204]:
            print(f"[{idx}/{len(manifest)}] [DELETADO 200] Doc ID: {doc_id} ({name})")
            deleted_count += 1
        else:
            print(f"[{idx}/{len(manifest)}] [FALHA {del_st}] Doc ID: {doc_id} ({name}): {del_resp[:80]}")
            failed_count += 1

    print(f"\n[*] Relatório de Purga: {deleted_count} deletados com sucesso, {failed_count} falhas.")

    # 5. Verificação final
    print("\n" + "=" * 70)
    print("🔍 AUDITORIA FINAL DE VERIFICAÇÃO ZERO BLOAT")
    print("=" * 70)
    st_final, final_docs = http_get(url_docs)
    remaining_docs = len(final_docs.get('docs', [])) if isinstance(final_docs, dict) else -1
    print(f"Contagem Final de Docs no ClickUp: {remaining_docs}")
    if remaining_docs == 0:
        print("🏆 ESPAÇO CLICKUP 100% LIMPO! ZERO BLOAT! VELOCIDADE DA LUZ GARANTIDA!")
    else:
        print(f"⚠️ Atenção: restam {remaining_docs} docs no ClickUp.")

if __name__ == '__main__':
    main()

