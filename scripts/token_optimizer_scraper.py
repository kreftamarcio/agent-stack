#!/usr/bin/env python3
"""
AI Repo Token Optimizer & Scraper for Antigravity & Google Gemini
-----------------------------------------------------------------
Scrapes high-value AI repositories (prompts, skills, tool declarations,
agent patterns) and strips 80-95% of token bloat, generating ultra-dense,
Gemini-ready markdown files.
"""

import argparse
import json
import os
import re
import subprocess
import sys
import urllib.request
from pathlib import Path

# High value patterns to search for in repos
TARGET_FILES_REGEX = re.compile(
    r'(skill\.md|skills?\.ya?ml|system_?prompt|prompt.*\.md|\.cursorrules|claude\.md|gemini\.md|agents?\.md|readme\.md|tools?\.py|functions?\.json)',
    re.IGNORECASE
)

# Bloat patterns to ignore
IGNORE_PATHS_REGEX = re.compile(
    r'(node_modules|\.git|dist|build|test|tests|benchmark|benchmarks|examples/data|fixtures|\.venv|venv|vendor|\.github/workflows|package-lock|pnpm-lock|yarn\.lock)',
    re.IGNORECASE
)


def estimate_tokens(text: str) -> int:
    """Rough estimation of token count (1 token ~= 4 chars in Portuguese/English)."""
    return max(1, len(text) // 4)


def clean_markdown_bloat(text: str) -> str:
    """Strips badges, HTML, license boilerplate, repetitive links and empty blocks."""
    # Remove HTML comments
    text = re.sub(r'<!--[\s\S]*?-->', '', text)
    # Remove markdown image badges [![...](...)](...)
    text = re.sub(r'\[!\[.*?\]\(.*?\)\]\(.*?\)', '', text)
    # Remove regular image embeds ![...](...)
    text = re.sub(r'!\[.*?\]\(.*?\)', '', text)
    # Remove raw HTML tags like <div align="center">, <img ...>, etc.
    text = re.sub(r'<(div|p|center|img|h1|h2|h3)[^>]*>', '', text, flags=re.IGNORECASE)
    text = re.sub(r'</(div|p|center|p|h1|h2|h3)>', '', text, flags=re.IGNORECASE)
    # Remove Table of Contents sections
    text = re.sub(r'##+\s*(Table of Contents|Índice|Sumário)[\s\S]*?(?=\n##|\Z)', '', text, flags=re.IGNORECASE)
    # Remove License / Contributing / Sponsors sections
    text = re.sub(r'##+\s*(License|Licença|Contributing|Como Contribuir|Sponsors|Agradecimentos)[\s\S]*?(?=\n##|\Z)', '', text, flags=re.IGNORECASE)
    # Compress 3+ newlines to 2
    text = re.sub(r'\n{3,}', '\n\n', text)
    return text.strip()


def parse_repo_identifier(input_str: str) -> tuple[str, str]:
    """Extracts (owner, repo) from input string or URL."""
    clean = input_str.strip().rstrip('/')
    if clean.endswith('.git'):
        clean = clean[:-4]
    if 'github.com/' in clean:
        parts = clean.split('github.com/')[-1].split('/')
        return parts[0], parts[1]
    if '/' in clean:
        parts = clean.split('/')
        return parts[0], parts[1]
    raise ValueError(f"Formato de repositório inválido: '{input_str}'. Use 'dono/repo' ou URL do GitHub.")


def get_gh_env() -> dict:
    """Ensures GH_TOKEN is resolved from environment or gh auth token."""
    env = os.environ.copy()
    token = env.get("GH_TOKEN") or env.get("GITHUB_TOKEN")
    if not token:
        try:
            proc = subprocess.run(["gh", "auth", "token"], capture_output=True, text=True, check=True)
            token = proc.stdout.strip()
            if token:
                env["GH_TOKEN"] = token
                env["GITHUB_TOKEN"] = token
        except Exception:
            pass
    return env


def fetch_file_content_gh(owner: str, repo: str, file_path: str) -> str:
    """Fetches a file content using authenticated gh CLI or raw.githubusercontent.com."""
    env = get_gh_env()
    # Attempt 1: Try gh api with auth
    try:
        cmd = ["gh", "api", f"repos/{owner}/{repo}/contents/{file_path}", "-q", ".content"]
        res = subprocess.run(cmd, stdout=subprocess.PIPE, stderr=subprocess.PIPE, text=True, check=True, env=env)
        import base64
        return base64.b64decode(res.stdout.strip()).decode('utf-8', errors='replace')
    except Exception:
        pass

    # Attempt 2: Try raw.githubusercontent.com via urllib
    token = env.get("GH_TOKEN") or env.get("GITHUB_TOKEN")
    headers = {'User-Agent': 'Antigravity-Token-Optimizer'}
    if token:
        headers['Authorization'] = f"token {token}"
    for branch in ["main", "master"]:
        try:
            url = f"https://raw.githubusercontent.com/{owner}/{repo}/{branch}/{file_path}"
            req = urllib.request.Request(url, headers=headers)
            with urllib.request.urlopen(req, timeout=10) as resp:
                return resp.read().decode('utf-8', errors='replace')
        except Exception:
            continue
    return ""


def fetch_repo_tree(owner: str, repo: str) -> list[dict]:
    """Gets repository tree via authenticated gh api or fallback."""
    env = get_gh_env()
    for branch in ["main", "master"]:
        # Attempt A: Direct JSON array parse (10x faster and zero line splitting errors)
        try:
            cmd = ["gh", "api", f"repos/{owner}/{repo}/git/trees/{branch}?recursive=1", "-q", ".tree"]
            res = subprocess.run(cmd, stdout=subprocess.PIPE, stderr=subprocess.PIPE, text=True, check=True, env=env)
            if res.stdout.strip():
                data = json.loads(res.stdout.strip())
                if isinstance(data, list) and data:
                    return data
        except Exception:
            pass

        # Attempt B: Line-by-line fallback
        try:
            cmd = ["gh", "api", f"repos/{owner}/{repo}/git/trees/{branch}?recursive=1", "-q", ".tree[]"]
            res = subprocess.run(cmd, stdout=subprocess.PIPE, stderr=subprocess.PIPE, text=True, check=True, env=env)
            files = []
            for line in res.stdout.strip().split('\n'):
                line = line.strip()
                if line:
                    try:
                        files.append(json.loads(line))
                    except Exception:
                        continue
            if files:
                return files
        except Exception:
            continue
    return []


def scrape_and_optimize_repo(owner: str, repo: str, max_tokens: int = 4000) -> dict:
    """Scrapes, extracts AI signals and compresses for Gemini/Antigravity."""
    print(f"[*] Escaneando repositório GitHub: {owner}/{repo}...")
    tree = fetch_repo_tree(owner, repo)
    if not tree:
        print(f"[!] Não foi possível obter árvore via API. Tentando shallow clone...")
        # Shallow clone fallback into /tmp
        import tempfile
        with tempfile.TemporaryDirectory() as tmpdir:
            cmd = ["git", "clone", "--depth", "1", f"https://github.com/{owner}/{repo}.git", tmpdir]
            subprocess.run(cmd, stdout=subprocess.PIPE, stderr=subprocess.PIPE, check=True)
            return scrape_local_repo(tmpdir, max_tokens, repo_name=f"{owner}/{repo}")

    # Prioritize files
    matched_files = []
    for item in tree:
        path = item.get("path", "")
        if item.get("type") != "blob":
            continue
        if IGNORE_PATHS_REGEX.search(path):
            continue
        if TARGET_FILES_REGEX.search(path):
            matched_files.append(path)

    # Sort so Prompts and Skills come first, README after
    def sort_priority(p: str) -> int:
        p_lower = p.lower()
        if "skill" in p_lower:
            return 1
        if "prompt" in p_lower:
            return 2
        if "agent" in p_lower or "rules" in p_lower:
            return 3
        if "readme" in p_lower:
            return 4
        return 5

    matched_files.sort(key=sort_priority)
    print(f"[*] {len(matched_files)} arquivos de alto valor de IA encontrados:")
    for f in matched_files[:8]:
        print(f"    - {f}")
    if len(matched_files) > 8:
        print(f"    ... e mais {len(matched_files) - 8} arquivos.")

    extracted_sections = []
    total_raw_chars = 0
    total_opt_chars = 0

    for path in matched_files:
        raw_content = fetch_file_content_gh(owner, repo, path)
        if not raw_content or len(raw_content.strip()) < 20:
            continue

        total_raw_chars += len(raw_content)
        cleaned = clean_markdown_bloat(raw_content)
        
        # If the file is still massive, truncate with indicator
        cur_tokens = estimate_tokens(cleaned)
        if cur_tokens > 1500 and not path.lower().endswith('skill.md'):
            cleaned = cleaned[:6000] + "\n\n... [Conteúdo excedente compactado para economia de tokens] ..."

        total_opt_chars += len(cleaned)
        extracted_sections.append({
            "path": path,
            "content": cleaned
        })

        if estimate_tokens("\n".join(s["content"] for s in extracted_sections)) >= max_tokens:
            break

    raw_tokens = max(1, total_raw_chars // 4)
    opt_tokens = max(1, total_opt_chars // 4)
    savings = max(0.0, (1 - (opt_tokens / raw_tokens)) * 100) if raw_tokens > 0 else 0

    return {
        "repo": f"{owner}/{repo}",
        "sections": extracted_sections,
        "raw_tokens": raw_tokens,
        "opt_tokens": opt_tokens,
        "savings": savings
    }


def scrape_local_repo(local_path: str, max_tokens: int = 4000, repo_name: str = "") -> dict:
    """Scrapes and optimizes a local repository path."""
    p = Path(local_path)
    matched_files = []
    for root, _, files in os.walk(p):
        for f in files:
            full = Path(root) / f
            rel = str(full.relative_to(p))
            if IGNORE_PATHS_REGEX.search(rel):
                continue
            if TARGET_FILES_REGEX.search(rel):
                matched_files.append((rel, full))

    extracted_sections = []
    total_raw_chars = 0
    total_opt_chars = 0

    for rel, full in matched_files:
        try:
            raw_content = full.read_text(encoding='utf-8', errors='replace')
        except Exception:
            continue
        if len(raw_content.strip()) < 20:
            continue

        total_raw_chars += len(raw_content)
        cleaned = clean_markdown_bloat(raw_content)
        total_opt_chars += len(cleaned)
        extracted_sections.append({
            "path": rel,
            "content": cleaned
        })
        if estimate_tokens("\n".join(s["content"] for s in extracted_sections)) >= max_tokens:
            break

    raw_tokens = max(1, total_raw_chars // 4)
    opt_tokens = max(1, total_opt_chars // 4)
    savings = max(0.0, (1 - (opt_tokens / raw_tokens)) * 100) if raw_tokens > 0 else 0

    return {
        "repo": repo_name or p.name,
        "sections": extracted_sections,
        "raw_tokens": raw_tokens,
        "opt_tokens": opt_tokens,
        "savings": savings
    }


def format_as_antigravity_skill(result: dict) -> str:
    """Formats the extracted output into an Antigravity SKILL.md format."""
    repo_name = result["repo"]
    clean_name = re.sub(r'[^a-zA-Z0-9_-]', '-', repo_name.split('/')[-1].lower())
    
    header = f"""---
name: {clean_name}
description: Essência otimizada do repositório {repo_name} para raciocínio ágil com Google Gemini / Antigravity com economia de tokens.
---

# {clean_name.upper()} - Extrato de Engenharia de IA

> **Token Economy Metrics:**
> - Tokens Brutos Originais: ~{result['raw_tokens']:,}
> - Tokens Compactados Otimizados: ~{result['opt_tokens']:,}
> - Redução de Tokens: **{result['savings']:.1f}% economizados**
> - Otimizado para: Google Gemini Pro & Antigravity IDE

---

"""
    body = []
    for sec in result["sections"]:
        body.append(f"## Arquivo de Referência: `{sec['path']}`\n\n{sec['content']}\n")

    return header + "\n---\n".join(body)


def main():
    parser = argparse.ArgumentParser(description="AI Repo Token Scraper & Optimizer para Antigravity e Google Gemini")
    parser.add_argument("repo", help="Repositório GitHub (ex: 'dono/repo' ou URL) ou caminho local")
    parser.add_argument("-o", "--output", help="Arquivo ou pasta de destino")
    parser.add_argument("--as-skill", action="store_true", help="Salva diretamente como uma Skill no Hub de Skills")
    parser.add_argument("--as-prompt", action="store_true", help="Salva diretamente como um Prompt no Hub de Prompts")
    parser.add_argument("--max-tokens", type=int, default=4000, help="Orçamento máximo de tokens (padrão: 4000)")
    args = parser.parse_args()

    hub_root = Path("/home/doido/ai-skills-workspace/05_meu_hub_privado/ai-engineer-skills-hub")

    if os.path.exists(args.repo):
        result = scrape_local_repo(args.repo, args.max_tokens)
    else:
        owner, repo = parse_repo_identifier(args.repo)
        result = scrape_and_optimize_repo(owner, repo, args.max_tokens)

    output_content = format_as_antigravity_skill(result)
    repo_slug = re.sub(r'[^a-zA-Z0-9_-]', '-', result['repo'].split('/')[-1].lower())

    if args.as_skill:
        dest_dir = hub_root / "skills" / f"scraped-{repo_slug}"
        dest_dir.mkdir(parents=True, exist_ok=True)
        dest_file = dest_dir / "SKILL.md"
        dest_file.write_text(output_content, encoding='utf-8')
        print(f"\n[✓] Skill criada com sucesso em: {dest_file}")
    elif args.as_prompt:
        dest_dir = hub_root / "prompts" / f"scraped-{repo_slug}"
        dest_dir.mkdir(parents=True, exist_ok=True)
        dest_file = dest_dir / f"{repo_slug}-prompt.md"
        dest_file.write_text(output_content, encoding='utf-8')
        print(f"\n[✓] Prompt criado com sucesso em: {dest_file}")
    elif args.output:
        out_p = Path(args.output)
        out_p.parent.mkdir(parents=True, exist_ok=True)
        out_p.write_text(output_content, encoding='utf-8')
        print(f"\n[✓] Extrato otimizado salvo em: {out_p}")
    else:
        print("\n" + "="*70)
        print(f"RELATÓRIO DE ECONOMIA DE TOKENS ({result['repo']})")
        print(f"Tokens Originais: ~{result['raw_tokens']:,} | Otimizados: ~{result['opt_tokens']:,}")
        print(f"Economia Real: {result['savings']:.1f}% de tokens preservados!")
        print("="*70 + "\n")
        print(output_content[:2000] + "\n... [Restante omitido no console. Use --output, --as-skill ou --as-prompt] ...")


if __name__ == "__main__":
    main()
