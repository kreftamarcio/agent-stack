#!/usr/bin/env python3
"""
extract_agent_skills_last.py — Extract embedded skills from agent definition JSON files in last/
Creates standardized SKILL.md and metadata.json for each embedded agent skill.
"""

import os
import re
import json

LAST_DIR = "/home/marcio/Downloads/Hyper/last"
OUT_DIR = "/home/marcio/Downloads/Hyper/last/extracted_skills"

def slugify(text: str) -> str:
    slug = re.sub(r"[^\w\-]+", "-", text.lower())
    slug = re.sub(r"-+", "-", slug).strip("-")
    return slug or "skill"

def main():
    os.makedirs(OUT_DIR, exist_ok=True)
    print(f"[*] Extracting embedded agent skills from {LAST_DIR} to {OUT_DIR}...")
    
    agent_files = [
        "agent-engenheiro-chefe-de-skills.json",
        "agent-analista-de-evid-ncia-fail-closed.json",
        "agent-repo-standards-engineer.json"
    ]
    
    extracted_count = 0
    skills_meta = []
    
    for af in agent_files:
        af_path = os.path.join(LAST_DIR, af)
        if not os.path.exists(af_path):
            continue
            
        with open(af_path, "r", encoding="utf-8") as jf:
            agent_data = json.load(jf)
            
        agent_name = agent_data.get("data", {}).get("name", "Unknown Agent")
        skills = agent_data.get("data", {}).get("skills", [])
        
        for s in skills:
            if not isinstance(s, dict):
                continue
                
            name = s.get("name", "Unnamed Skill")
            slug = slugify(name)
            skill_dir = os.path.join(OUT_DIR, slug)
            os.makedirs(skill_dir, exist_ok=True)
            
            desc = s.get("description") or s.get("whenToUse") or name
            tags = s.get("tags", [])
            body = s.get("skillMdBody", "").strip()
            
            # Format frontmatter
            fm_lines = [
                "---",
                f"name: {json.dumps(name)}",
                f"description: {json.dumps(desc)}",
                f"origin_agent: {json.dumps(agent_name)}",
                f"tags: {json.dumps(tags)}"
            ]
            if s.get("whenToUse"):
                fm_lines.append(f"when_to_use: {json.dumps(s.get('whenToUse'))}")
            fm_lines.append("---\n")
            
            full_md = "\n".join(fm_lines)
            if body:
                full_md += "\n" + body + "\n"
            else:
                full_md += f"\n# {name}\n\n{desc}\n"
                
            skill_file = os.path.join(skill_dir, "SKILL.md")
            with open(skill_file, "w", encoding="utf-8") as sf:
                sf.write(full_md)
                
            meta_file = os.path.join(skill_dir, "metadata.json")
            meta_payload = {
                "name": name,
                "slug": slug,
                "description": desc,
                "origin_agent": agent_name,
                "source_file": af,
                "tags": tags,
                "whenToUse": s.get("whenToUse"),
                "authType": s.get("authType"),
                "scripts": s.get("scripts", []),
                "references": s.get("references", []),
                "size_bytes": os.path.getsize(skill_file)
            }
            with open(meta_file, "w", encoding="utf-8") as mf:
                json.dump(meta_payload, mf, indent=2, ensure_ascii=False)
                
            extracted_count += 1
            skills_meta.append(meta_payload)
            print(f"[+] Extracted: {name} ({os.path.getsize(skill_file)} bytes) -> {skill_dir}")

    # Generate INDEX.md for last/extracted_skills
    index_md = "# Skills Extraídas dos Agentes Canônicos (`last/`)\n\n"
    index_md += f"**Total de Skills Extraídas:** {extracted_count}\n"
    index_md += "**Origem:** Agentes exportados (`agent-engenheiro-chefe-de-skills`, `agent-analista-de-evid-ncia-fail-closed`, `agent-repo-standards-engineer`)\n\n"
    index_md += "| Skill | Agente de Origem | Tamanho | Tags | Descrição |\n"
    index_md += "|---|---|---|---|---|\n"
    for sm in sorted(skills_meta, key=lambda x: x["name"]):
        tag_str = ", ".join(sm["tags"][:3])
        index_md += f"| [`{sm['name']}`](file://{OUT_DIR}/{sm['slug']}/SKILL.md) | `{sm['origin_agent']}` | {sm['size_bytes']} B | `{tag_str}` | {sm['description'][:100]}... |\n"
        
    with open(os.path.join(OUT_DIR, "INDEX.md"), "w", encoding="utf-8") as f:
        f.write(index_md)
        
    print(f"\n[+] Extração concluída com sucesso! {extracted_count} skills salvas em {OUT_DIR}")

if __name__ == "__main__":
    main()
