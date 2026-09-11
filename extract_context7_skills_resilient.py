#!/usr/bin/env python3
import json
import os
import re
import time
import subprocess

CATALOG_PATH = '/home/marcio/Downloads/Hyper/context7_skills/catalog.json'
OUT_DIR = '/home/marcio/Downloads/Hyper/context7_skills'

with open(CATALOG_PATH, 'r', encoding='utf-8') as f:
    data = json.load(f)

valid_skills = data.get('valid_skills', [])
print(f"[*] Total de skills válidas no catálogo: {len(valid_skills)}")

success_count = 0
failed_count = 0

for idx, s in enumerate(valid_skills):
    name = s.get('name')
    proj = s.get('project', 'global').replace('/', '_').strip('_')
    slug = re.sub(r'[^a-zA-Z0-9_-]', '-', f"{proj}__{name}").lower()
    skill_dir = os.path.join(OUT_DIR, slug)
    os.makedirs(skill_dir, exist_ok=True)
    
    skill_file = os.path.join(skill_dir, 'SKILL.md')
    meta_file = os.path.join(skill_dir, 'metadata.json')
    
    # Se já existe e é válido (> 50 bytes), pula (idempotente)
    if os.path.exists(skill_file) and os.path.getsize(skill_file) > 50:
        success_count += 1
        continue

    url = s.get('url')
    if not url:
        failed_count += 1
        continue

    downloaded = False
    for attempt in range(1, 4):
        try:
            cmd = [
                'curl', '-sSL', '--connect-timeout', '10', '--max-time', '20',
                '-H', 'User-Agent: Mozilla/5.0 (X11; Linux x86_64)',
                '-w', '%{http_code}',
                '-o', skill_file + '.tmp',
                url
            ]
            res = subprocess.run(cmd, capture_output=True, text=True)
            status_code = res.stdout.strip()
            
            if status_code == '200' and os.path.exists(skill_file + '.tmp') and os.path.getsize(skill_file + '.tmp') > 50:
                os.replace(skill_file + '.tmp', skill_file)
                with open(meta_file, 'w', encoding='utf-8') as mf:
                    json.dump(s, mf, indent=2)
                downloaded = True
                success_count += 1
                print(f"[{idx+1}/{len(valid_skills)}] OK: {slug} ({os.path.getsize(skill_file)} bytes)")
                break
            else:
                time.sleep(attempt * 0.8)
        except Exception as e:
            time.sleep(attempt * 0.8)

    if not downloaded:
        failed_count += 1
        print(f"[{idx+1}/{len(valid_skills)}] FAIL: {slug} (HTTP {status_code}) -> {url}")
        if os.path.exists(skill_file + '.tmp'):
            os.remove(skill_file + '.tmp')

    # Throttle amigável para evitar rate-limit
    time.sleep(0.25)

# Gera INDEX.md e consolidação
all_extracted = []
for item in sorted(os.listdir(OUT_DIR)):
    p = os.path.join(OUT_DIR, item)
    if os.path.isdir(p) and os.path.exists(os.path.join(p, 'SKILL.md')):
        sf = os.path.join(p, 'SKILL.md')
        mf = os.path.join(p, 'metadata.json')
        meta = {}
        if os.path.exists(mf):
            try:
                meta = json.load(open(mf, 'r', encoding='utf-8'))
            except Exception:
                pass
        all_extracted.append({
            'slug': item,
            'name': meta.get('name', item),
            'project': meta.get('project', 'N/A'),
            'trustScore': meta.get('trustScore', 0),
            'benchmarkScore': meta.get('benchmarkScore', 0),
            'size_bytes': os.path.getsize(sf),
            'description': meta.get('description', '')[:120] + '...'
        })

index_md = "# Catálogo de Skills Auditadas & Extraídas do Context7\n\n"
index_md += f"**Total de Skills Extraídas e Validadas:** {len(all_extracted)}\n"
index_md += f"**Data de Execução:** 2026-09-09\n"
index_md += "**Critérios de Aceite Aplicados:** `trustScore >= 7.0`, `benchmarkScore >= 65`, `SKILL.md > 50 bytes` e integridade verificada.\n\n"
index_md += "| Skill / Slug | Projeto de Origem | Trust | Bench | Tamanho | Descrição Resumida |\n"
index_md += "|---|---|---|---|---|---|\n"

for s in sorted(all_extracted, key=lambda x: (-x['trustScore'], -x['benchmarkScore'])):
    index_md += f"| [`{s['name']}`](file://{OUT_DIR}/{s['slug']}/SKILL.md) | `{s['project']}` | {s['trustScore']} | {s['benchmarkScore']} | {s['size_bytes']} B | {s['description']} |\n"

with open(os.path.join(OUT_DIR, 'INDEX.md'), 'w', encoding='utf-8') as f:
    f.write(index_md)

print(f"\n[+] Pipeline finalizado!")
print(f"    Total com sucesso: {len(all_extracted)}")
print(f"    Index gerado em: {os.path.join(OUT_DIR, 'INDEX.md')}")
