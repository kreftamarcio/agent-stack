#!/usr/bin/env python3
"""
extract_q1eval_skills.py — Extract and standardize skills from q1eval/skills and q1eval/catalog/sources
Emits standardized SKILL.md and metadata.json for each item.
"""

import os
import re
import json

BASE_DIR = "/home/marcio/Downloads/Hyper/q1eval"
OUT_DIR = "/home/marcio/Downloads/Hyper/q1eval/extracted_skills"

def slugify(text: str) -> str:
    slug = re.sub(r"[^\w\-]+", "-", text.lower())
    slug = re.sub(r"-+", "-", slug).strip("-")
    return slug or "skill"

def extract_frontmatter(content: str):
    if content.startswith("---"):
        parts = content.split("---", 2)
        if len(parts) >= 3:
            return parts[1], parts[2]
    return "", content

def main():
    os.makedirs(OUT_DIR, exist_ok=True)
    print(f"[*] Standardizing q1eval skills to {OUT_DIR}...")
    
    targets = [
        ("q1eval_skills", os.path.join(BASE_DIR, "skills")),
        ("q1eval_sources", os.path.join(BASE_DIR, "catalog", "sources"))
    ]
    
    count = 0
    skills_meta = []
    
    for origin, dirpath in targets:
        if not os.path.exists(dirpath):
            continue
            
        for f in sorted(os.listdir(dirpath)):
            if not f.endswith(".md"):
                continue
                
            fp = os.path.join(dirpath, f)
            with open(fp, "r", encoding="utf-8") as rf:
                raw_text = rf.read().strip()
                
            name = f[:-3]
            slug = slugify(name)
            skill_dir = os.path.join(OUT_DIR, slug)
            os.makedirs(skill_dir, exist_ok=True)
            
            fm_text, body = extract_frontmatter(raw_text)
            
            # Determine description
            desc = ""
            lines = raw_text.splitlines()
            for line in lines:
                if line.startswith("description:"):
                    desc = line.replace("description:", "").strip().strip('"\'')
                    break
                elif line.startswith("**Quando usar:**") or line.startswith("## Descrição"):
                    desc = line[:140]
                    break
            if not desc:
                # First non-header line
                for line in lines:
                    line = line.strip()
                    if line and not line.startswith("#") and not line.startswith("---"):
                        desc = line[:140]
                        break
            if not desc:
                desc = f"Q1 Evaluation & Calibration Skill: {name}"
                
            # If no frontmatter in raw_text, synthesize clean frontmatter
            if not raw_text.startswith("---"):
                full_md = f"""---
name: {json.dumps(name)}
description: {json.dumps(desc)}
origin: {json.dumps(origin)}
tier: "eval"
tags: ["eval", "q1", "calibration", "guardrails"]
---

{raw_text}
"""
            else:
                full_md = raw_text
                
            skill_file = os.path.join(skill_dir, "SKILL.md")
            with open(skill_file, "w", encoding="utf-8") as sf:
                sf.write(full_md.strip() + "\n")
                
            meta_payload = {
                "name": name,
                "slug": slug,
                "origin": origin,
                "source_file": f,
                "description": desc,
                "size_bytes": os.path.getsize(skill_file),
                "tier": "eval"
            }
            with open(os.path.join(skill_dir, "metadata.json"), "w", encoding="utf-8") as mf:
                json.dump(meta_payload, mf, indent=2, ensure_ascii=False)
                
            count += 1
            skills_meta.append(meta_payload)
            print(f"[+] Extracted: {name} -> {skill_dir}")

    # Generate INDEX.md
    index_md = "# Skills & Fontes Canônicas de Avaliação (`q1eval`)\n\n"
    index_md += f"**Total de Skills Extraídas e Padronizadas:** {count}\n\n"
    index_md += "| Skill | Origem | Tamanho | Descrição |\n"
    index_md += "|---|---|---|---|\n"
    for sm in sorted(skills_meta, key=lambda x: x["name"]):
        index_md += f"| [`{sm['name']}`](file://{OUT_DIR}/{sm['slug']}/SKILL.md) | `{sm['origin']}` | {sm['size_bytes']} B | {sm['description'][:100]}... |\n"
        
    with open(os.path.join(OUT_DIR, "INDEX.md"), "w", encoding="utf-8") as f:
        f.write(index_md)
        
    print(f"\n[+] Total de {count} skills padronizadas com sucesso em {OUT_DIR}")

if __name__ == "__main__":
    main()
