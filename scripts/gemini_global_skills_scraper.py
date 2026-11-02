#!/usr/bin/env python3
"""
Gemini & Antigravity Authenticated API Skills Harvester
------------------------------------------------------
Uses authenticated GitHub API to discover, extract, token-optimize
and install the world's highest-tier skills for Google Antigravity & Gemini.
"""

import argparse
import base64
import json
import os
import re
import subprocess
import sys
from pathlib import Path
from typing import Dict, List, Optional, Tuple

HUB_ROOT = Path("/home/doido/ai-skills-workspace/05_meu_hub_privado/ai-engineer-skills-hub")
HUB_SKILLS = HUB_ROOT / "skills"
AGENTS_SKILLS = HUB_ROOT / ".agents" / "skills"
WORKSPACE_ROOT = Path("/home/doido/ai-skills-workspace")

# Top Repositories in the World for Gemini & Antigravity
TOP_WORLD_GEMINI_REPOS = [
    "google-gemini/gemini-skills",
    "rominirani/antigravity-skills",
    "rmyndharis/antigravity-skills",
    "google/skills",
    "google-labs-code/stitch-skills",
    "compnew2006/Spec-Kit-Antigravity-Skills",
    "gemini-cli-extensions/conductor",
    "WilkoMarketing/antigravity-n8n-skills",
    "nroadley/Creating-Oneshot-Hero-Landing-Pages"
]


def clean_markdown_bloat(text: str) -> str:
    """Strips badges, HTML comments, repetitive links and empty blocks for token savings."""
    text = re.sub(r'<!--[\s\S]*?-->', '', text)
    text = re.sub(r'\[!\[.*?\]\(.*?\)\]\(.*?\)', '', text)
    text = re.sub(r'!\[.*?\]\(.*?\)', '', text)
    text = re.sub(r'<div align="center">[\s\S]*?<\/div>', '', text, flags=re.IGNORECASE)
    text = re.sub(r'<p align="center">[\s\S]*?<\/p>', '', text, flags=re.IGNORECASE)
    text = re.sub(r'<img\s+[^>]*>', '', text, flags=re.IGNORECASE)
    text = re.sub(r'\n{3,}', '\n\n', text)
    return text.strip()


def sanitize_skill_name(name: str) -> str:
    """Sanitizes skill directory and frontmatter name."""
    clean = re.sub(r'[^a-zA-Z0-9_-]', '-', name.strip().lower())
    return re.sub(r'-+', '-', clean).strip('-')


def extract_or_build_frontmatter(content: str, fallback_name: str, fallback_desc: str) -> Tuple[dict, str]:
    """Ensures valid YAML frontmatter exists with name and description."""
    frontmatter = {"name": fallback_name, "description": fallback_desc}
    body = content

    if content.startswith("---"):
        parts = content.split("---", 2)
        if len(parts) >= 3:
            raw_fm = parts[1]
            body = parts[2].strip()
            name_m = re.search(r'^name:\s*(.+)$', raw_fm, re.MULTILINE)
            desc_m = re.search(r'^description:\s*(.+)$', raw_fm, re.MULTILINE)
            if name_m:
                frontmatter["name"] = name_m.group(1).strip().strip('"\'')
            if desc_m:
                frontmatter["description"] = desc_m.group(1).strip().strip('"\'')

    desc = frontmatter.get("description", fallback_desc)
    if not desc or desc.lower() == "none":
        first_line = [l for l in body.split('\n') if l.strip() and not l.startswith('#')]
        desc = (first_line[0][:150] if first_line else f"Skill de alta performance para Gemini: {fallback_name}")
    frontmatter["description"] = desc.strip()
    return frontmatter, body


def install_skill(skill_name: str, skill_content: str, description: str = "") -> Path:
    """Installs a skill in the hub and links it into .agents/skills."""
    clean_name = sanitize_skill_name(skill_name)
    target_dir = HUB_SKILLS / clean_name
    target_dir.mkdir(parents=True, exist_ok=True)
    target_file = target_dir / "SKILL.md"

    fm, body = extract_or_build_frontmatter(
        skill_content, clean_name, description or f"Skill otimizada para Google Gemini: {clean_name}"
    )
    cleaned_body = clean_markdown_bloat(body)

    final_content = f"""---
name: {fm['name']}
description: {fm['description']}
---

{cleaned_body}
"""
    target_file.write_text(final_content, encoding='utf-8')

    # Maintain link in .agents/skills
    AGENTS_SKILLS.mkdir(parents=True, exist_ok=True)
    link_path = AGENTS_SKILLS / clean_name
    if not link_path.exists():
        rel_target = Path(f"../../skills/{clean_name}")
        link_path.symlink_to(rel_target)

    return target_file


def fetch_gh_api_tree(owner: str, repo: str) -> List[dict]:
    """Fetches recursive tree via authenticated GitHub API."""
    for branch in ["main", "master"]:
        try:
            cmd = ["gh", "api", f"repos/{owner}/{repo}/git/trees/{branch}?recursive=1", "-q", ".tree[]"]
            res = subprocess.run(cmd, stdout=subprocess.PIPE, stderr=subprocess.PIPE, text=True, check=True)
            files = []
            for line in res.stdout.strip().split('\n'):
                if line:
                    files.append(json.loads(line))
            if files:
                return files
        except Exception:
            continue
    return []


def fetch_gh_api_content(owner: str, repo: str, file_path: str) -> str:
    """Fetches file content via authenticated GitHub API."""
    try:
        cmd = ["gh", "api", f"repos/{owner}/{repo}/contents/{file_path}", "-q", ".content"]
        res = subprocess.run(cmd, stdout=subprocess.PIPE, stderr=subprocess.PIPE, text=True, check=True)
        return base64.b64decode(res.stdout.strip()).decode('utf-8', errors='replace')
    except Exception:
        return ""


def harvest_repo_authenticated(repo_full_name: str, max_skills: int = 25) -> int:
    """Scrapes skills from GitHub using the authenticated gh API."""
    print(f"\n[🔑 API AUTENTICADA] Escaneando {repo_full_name} via GitHub REST API...")
    parts = repo_full_name.split('/')
    if len(parts) != 2:
        return 0
    owner, repo = parts

    tree = fetch_gh_api_tree(owner, repo)
    if not tree:
        print(f"  [!] Árvore vazia ou repositório não acessível: {repo_full_name}")
        return 0

    skill_files = [item["path"] for item in tree if item.get("path", "").lower().endswith("skill.md")]
    print(f"  [★] {len(skill_files)} arquivo(s) SKILL.md encontrados na árvore do repo.")

    count = 0
    repo_slug = sanitize_skill_name(repo)

    for path in skill_files:
        if count >= max_skills:
            break
        
        # Name formulation
        parent_name = path.split('/')[-2] if '/' in path else "core"
        if parent_name == "skills":
            parent_name = path.split('/')[-1].replace('.md', '')
        
        skill_name = f"{repo_slug}-{parent_name}"
        content = fetch_gh_api_content(owner, repo, path)
        if content and len(content.strip()) > 30:
            install_skill(skill_name, content)
            print(f"    [✓] Instalada: {sanitize_skill_name(skill_name)} (via API)")
            count += 1

    return count


def sync_all_agents_symlinks() -> int:
    """Ensures every skill in skills/ is linked into .agents/skills."""
    AGENTS_SKILLS.mkdir(parents=True, exist_ok=True)
    count = 0
    for d in HUB_SKILLS.iterdir():
        if d.is_dir() and (d / "SKILL.md").exists():
            link = AGENTS_SKILLS / d.name
            if not link.exists():
                link.symlink_to(Path(f"../../skills/{d.name}"))
            count += 1
    return count


def main():
    parser = argparse.ArgumentParser(description="Scraper Autenticado de Skills para Antigravity & Google Gemini")
    parser.add_argument("--top-world", action="store_true", help="Varre a lista dos melhores repositórios do mundo para Gemini & Antigravity via API autenticada")
    parser.add_argument("--repo", help="Repositório GitHub específico para extrair skills via API autenticada (ex: 'google-gemini/gemini-skills')")
    parser.add_argument("--sync", action="store_true", help="Sincroniza symlinks no diretório .agents/skills")
    args = parser.parse_args()

    print("╔══════════════════════════════════════════════════════════╗")
    print("║   🧙 GEMINI & ANTIGRAVITY AUTHENTICATED API HARVESTER    ║")
    print("╚══════════════════════════════════════════════════════════╝")

    # Verify gh auth
    try:
        auth_check = subprocess.run(["gh", "auth", "status"], stdout=subprocess.PIPE, stderr=subprocess.PIPE, text=True)
        if "Logged in to github.com" in auth_check.stdout or "Logged in to github.com" in auth_check.stderr:
            print("[✓] GitHub API Autenticada Ativa (Limite: 5.000 requisições/hora)\n")
        else:
            print("[!] Aviso: GitHub CLI não autenticado, usando requisições públicas.")
    except Exception as e:
        print(f"[!] Erro ao checar autenticação: {e}")

    total = 0
    if args.repo:
        total += harvest_repo_authenticated(args.repo)
    elif args.top_world or len(sys.argv) == 1:
        print("═══ INICIANDO VARREDURA DOS MELHORES REPOSITÓRIOS DO MUNDO ═══")
        for repo in TOP_WORLD_GEMINI_REPOS:
            total += harvest_repo_authenticated(repo)

    synced = sync_all_agents_symlinks()
    print("\n" + "="*70)
    print(f"VARREDURA AUTENTICADA CONCLUÍDA")
    print(f"Novas skills importadas nesta rodada: {total}")
    print(f"Total de skills ativas e integradas no Hub: {synced}")
    print("="*70)


if __name__ == "__main__":
    main()
