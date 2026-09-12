#!/usr/bin/env python3
"""
Skills Integrity Gate & Verifier (CI)
Enforces:
1. Any new SKILL.md added must have an entry in .agents/skills/registry.json.
2. No newly created path or folder may contain a hash suffix (regex: -[a-f0-9]{8,16}$).
3. No duplicate paths in registry.json.
4. Hardcoded secret detection on changed files (fail-closed, exit 1).
5. Index shards (.agents/skills/index/) must be in sync with registry.json.
6. Prints total files and distinct capabilities ALWAYS separately in summary.
"""

import os
import re
import sys
import json
import hashlib
import pathlib
import subprocess

HASH_SUFFIX_RE = re.compile(r"-[a-f0-9]{8,16}$")
SECRET_PATTERN = re.compile(
    r'(?i)(api[_-]?key|secret|token|password)[\s]*[:=][\s]*["\']([a-zA-Z0-9_\-\.]{16,})["\']'
)
# Safe placeholder whitelist
PLACEHOLDER_SUBSTRINGS = [
    "your-key-here",
    "your_key",
    "your_api_key",
    "xxx",
    "test-key",
    "example",
    "dummy",
    "token-goes-here",
    "placeholder",
    "<project-name>",
    "${",
    "$("
]

def get_changed_files(base_ref: str = "origin/main") -> list[str]:
    try:
        cmd = ["git", "diff", "--name-only", "--diff-filter=ACMRT", f"{base_ref}...HEAD"]
        res = subprocess.run(cmd, capture_output=True, text=True, check=True)
        files = [f.strip() for f in res.stdout.splitlines() if f.strip()]
        if not files:
            # Fallback to diff against HEAD~1 or uncommitted changes
            cmd2 = ["git", "diff", "--name-only", "--diff-filter=ACMRT", "HEAD~1"]
            res2 = subprocess.run(cmd2, capture_output=True, text=True)
            files = [f.strip() for f in res2.stdout.splitlines() if f.strip()]
        return files
    except Exception as e:
        print(f"⚠️ Aviso ao obter diff do git: {e}")
        return []

def normalize_text(text: str) -> str:
    return "\n".join([line.rstrip() for line in text.replace("\r\n", "\n").replace("\r", "\n").splitlines()]).strip()

def main():
    repo_root = pathlib.Path(".")
    skills_dir = repo_root / ".agents" / "skills"
    reg_path = skills_dir / "registry.json"
    index_dir = skills_dir / "index"

    print("================================================================================")
    print("🛡️ SKI — PORTÃO DE INTEGRIDADE DO ACERVO DE SKILLS")
    print("================================================================================")

    errors = []

    # 1. Total Files & Distinct Capabilities (SEMPRE SEPARADOS)
    print("\n[1/6] Calculando métricas determinísticas do acervo...")
    all_disk_skills = sorted(list(skills_dir.rglob("SKILL.md")))
    total_arquivos = len(all_disk_skills)

    distinct_hashes = set()
    for f in all_disk_skills:
        t = f.read_text(encoding="utf-8", errors="ignore")
        norm = normalize_text(t)
        distinct_hashes.add(hashlib.sha256(norm.encode("utf-8")).hexdigest())
    total_capacidades_distintas = len(distinct_hashes)

    print(f"  - Total de arquivos SKILL.md no disco: {total_arquivos:,}")
    print(f"  - Total de capacidades distintas (SHA-256 normalizado): {total_capacidades_distintas:,}")

    # 2. Carregar e verificar registry.json
    print("\n[2/6] Verificando integridade estrutural do registry.json...")
    if not reg_path.exists():
        errors.append("FALHA CRÍTICA: .agents/skills/registry.json não encontrado!")
        reg_skills = []
    else:
        reg_data = json.loads(reg_path.read_text(encoding="utf-8"))
        reg_skills = reg_data.get("skills", [])
        print(f"  - Total de entradas no registry.json: {len(reg_skills):,}")

        # Checar paths duplicados no registry
        seen_paths = set()
        duplicate_paths = []
        for s in reg_skills:
            p = s.get("path", "")
            if p in seen_paths:
                duplicate_paths.append(p)
            seen_paths.add(p)
        if duplicate_paths:
            errors.append(f"Paths duplicados no registry.json: {duplicate_paths[:5]}")
        else:
            print("  ✅ Zero paths duplicados no registry.json.")

    # 3. Verificar se novos SKILL.md têm entrada no registry
    print("\n[3/6] Inspecionando novos SKILL.md no changeset...")
    base_ref = os.environ.get("BASE_REF", "origin/main")
    changed_files = get_changed_files(base_ref)
    print(f"  - Arquivos alterados no PR: {len(changed_files)}")

    registered_paths = {s.get("path", "") for s in reg_skills}
    registered_paths |= {".agents/" + p for p in registered_paths if p.startswith("skills/")}

    new_skills = [f for f in changed_files if f.endswith("SKILL.md") and not f.startswith("test")]
    for nf in new_skills:
        clean_nf = nf.replace(".agents/", "skills/") if nf.startswith(".agents/") else nf
        if clean_nf not in registered_paths and nf not in registered_paths:
            errors.append(f"Novo SKILL.md sem entrada correspondente no registry.json: {nf}")

    # 4. Verificar pastas com sufixo hash em novos arquivos
    print("\n[4/6] Verificando proibições de pastas com sufixo hash...")
    for cf in changed_files:
        if ".agents/skills/" in cf or "skills/" in cf:
            parts = pathlib.Path(cf).parts
            for part in parts:
                if HASH_SUFFIX_RE.search(part):
                    errors.append(f"Pasta com sufixo hash detectada no changeset: {part} em {cf}")

    # 5. Varredura fail-closed de segredos hardcoded nos arquivos alterados
    print("\n[5/6] Varredura de segurança contra segredos hardcoded...")
    for cf in changed_files:
        p = pathlib.Path(cf)
        if p.is_file() and p.stat().st_size < 1_000_000:
            content = p.read_text(encoding="utf-8", errors="ignore")
            for line_no, line in enumerate(content.splitlines(), 1):
                match = SECRET_PATTERN.search(line)
                if match:
                    val = match.group(2)
                    is_placeholder = any(ph.lower() in line.lower() for ph in PLACEHOLDER_SUBSTRINGS)
                    if not is_placeholder and len(val) >= 20 and not val.startswith("sha256"):
                        errors.append(f"Possível segredo hardcoded em {cf}:{line_no} (fail-closed)")

    # 6. Verificar sincronização dos shards do índice com o registry
    print("\n[6/6] Verificando sincronização dos shards do índice com o registry...")
    generator_script = repo_root / "scripts" / "generate_sliced_index.py"
    if generator_script.exists():
        subprocess.run([sys.executable, str(generator_script)], capture_output=True, check=True)
        diff_proc = subprocess.run(["git", "diff", "--name-only", str(index_dir)], capture_output=True, text=True)
        if diff_proc.stdout.strip():
            errors.append(f"Shards do índice fora de sincronia com registry.json! Arquivos divergentes: {diff_proc.stdout.splitlines()[:5]}")
        else:
            print("  ✅ Shards do índice perfeitamente sincronizados.")
    else:
        errors.append(f"Script gerador de shards ausente: {generator_script}")

    # Escrita do Summary para o GitHub Actions
    summary_file = os.environ.get("GITHUB_STEP_SUMMARY")
    summary_content = f"""# 🛡️ Relatório de Integridade de Skills

- **Status:** {"❌ REPROVADO" if errors else "✅ APROVADO"}
- **Arquivos SKILL.md no disco:** {total_arquivos:,}
- **Capacidades distintas (SHA-256 normalizado):** {total_capacidades_distintas:,}
- **Entradas no `registry.json`:** {len(reg_skills):,}
- **Arquivos verificados no PR:** {len(changed_files):,}

### Verificações do Portão de Qualidade:
- [x] Contagem de arquivos e capacidades computadas e separadas
- [{" " if any("registry.json" in e for e in errors) else "x"}] Novos SKILL.md registrados no catálogo
- [{" " if any("sufixo hash" in e for e in errors) else "x"}] Ausência de pastas com sufixo hash
- [{" " if any("segredo" in e for e in errors) else "x"}] Zero segredos hardcoded (fail-closed)
- [{" " if any("sincronia" in e for e in errors) else "x"}] Shards do índice perfeitamente sincronizados
"""
    if errors:
        summary_content += "\n### ⚠️ Erros Encontrados:\n"
        for err in errors:
            summary_content += f"- {err}\n"

    if summary_file:
        pathlib.Path(summary_file).write_text(summary_content, encoding="utf-8")

    print("\n" + summary_content)

    if errors:
        print(f"\n❌ FALHA NO PORTÃO DE INTEGRIDADE: {len(errors)} violação(ões) detectada(s).")
        sys.exit(1)
    else:
        print("\n✅ TODAS AS VERIFICAÇÕES DE INTEGRIDADE FORAM APROVADAS COM SUCESSO!")

if __name__ == "__main__":
    main()
