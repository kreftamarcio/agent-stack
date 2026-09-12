#!/usr/bin/env python3
"""
PR D: Declared Deduplication Audit & Proof
Identifies identical content hashes (SHA-256 of normalized text) and groups duplicates.
Invariants:
- Canonical path elected as shortest path without hash suffix (-[a-f0-9]{8,16}$)
- Each group has: { canonico, duplicatas[], hashCompartilhado }
- Reports TWO separate totals: arquivos SKILL.md and capacidades distintas
- ZERO deletions performed.
"""

import os
import re
import json
import hashlib
import pathlib
from collections import defaultdict

HASH_SUFFIX_RE = re.compile(r"-[a-f0-9]{8,16}$")

def normalize_text(text: str) -> str:
    return "\n".join([line.rstrip() for line in text.replace("\r\n", "\n").replace("\r", "\n").splitlines()]).strip()

def elect_canonical(paths: list[str]) -> tuple[str, list[str]]:
    """
    Elege o canônico:
    1. Preferência por caminhos sem sufixo hash (ex: -b45d9f9eb148)
    2. Preferência por caminho mais curto (menor comprimento e profundidade)
    3. Ordem alfabética como desempate determinístico
    """
    def score(p: str):
        dir_name = p.split("/")[-2] if len(p.split("/")) > 1 else ""
        has_hash_suffix = 1 if HASH_SUFFIX_RE.search(dir_name) else 0
        depth = len(p.split("/"))
        length = len(p)
        return (has_hash_suffix, depth, length, p)

    sorted_paths = sorted(paths, key=score)
    canonical = sorted_paths[0]
    duplicates = sorted_paths[1:]
    return canonical, duplicates

def main():
    skills_dir = pathlib.Path(".agents/skills")
    index_dir = skills_dir / "index"
    docs_dir = pathlib.Path("docs")

    index_dir.mkdir(parents=True, exist_ok=True)
    docs_dir.mkdir(parents=True, exist_ok=True)

    print("🔍 Varrendo todos os SKILL.md em .agents/skills...")
    hash_groups = defaultdict(list)
    total_skill_files = 0

    for p in sorted(skills_dir.rglob("SKILL.md")):
        total_skill_files += 1
        text = p.read_text(encoding="utf-8", errors="ignore")
        norm = normalize_text(text)
        h = hashlib.sha256(norm.encode("utf-8")).hexdigest()
        rel_path = "skills/" + p.relative_to(skills_dir).as_posix()
        hash_groups[h].append(rel_path)

    distinct_capabilities = len(hash_groups)

    print(f"\n📊 Totais Auditados:")
    print(f"  - Total de arquivos SKILL.md: {total_skill_files}")
    print(f"  - Capacidades distintas: {distinct_capabilities}")

    # 1. Identificar Duplicatas Exatas (mesmo hash)
    exact_duplicates = []
    total_redundant_files = 0

    for h, paths in sorted(hash_groups.items()):
        if len(paths) > 1:
            canon, dups = elect_canonical(paths)
            total_redundant_files += len(dups)
            exact_duplicates.append({
                "canonico": canon,
                "duplicatas": dups,
                "hashCompartilhado": h
            })

    duplicates_file = index_dir / "duplicates.json"
    duplicates_file.write_text(json.dumps(exact_duplicates, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
    print(f"✅ Gerado {duplicates_file} com {len(exact_duplicates)} grupos e {total_redundant_files} arquivos redundantes.")

    # 2. Gerar docs/DEDUP_REMOVAL_PLAN.md
    plan_lines = [
        "# 📋 Plano de Deduplicação Declarada — sheenabrantleybfl8f-png/ski",
        "",
        "> **Aviso de Conformidade:** NENHUM arquivo foi apagado neste PR.",
        "> Todas as remoções abaixo dependem de aprovação item a item.",
        "",
        f"- **Total de Arquivos SKILL.md Auditados:** {total_skill_files:,}",
        f"- **Capacidades Distintas (Hashes SHA-256 Únicos):** {distinct_capabilities:,}",
        f"- **Grupos com Conteúdo Idêntico (SHA-256 normalizado):** {len(exact_duplicates)}",
        f"- **Total de Arquivos Redundantes Propostos para Remoção:** {total_redundant_files}",
        "",
        "## 📑 Lista de Grupos de Duplicatas Confirmadas por Hash",
        "",
        "| # | Canônico Eleito (Path Mais Curto / Sem Sufixo Hash) | Duplicatas Propostas para Remoção | SHA-256 Compartilhado |",
        "| :-: | :--- | :--- | :---: |"
    ]
    for idx, g in enumerate(exact_duplicates, 1):
        dups_str = "<br>".join([f"`{d}`" for d in g["duplicatas"]])
        plan_lines.append(f"| {idx} | `{g['canonico']}` | {dups_str} | `{g['hashCompartilhado']}` |")

    plan_lines.extend([
        "",
        "## 🛠️ Procedimento de Exclusão Pós-Aprovação",
        "Após o seu 'de acordo', um script removerá unicamente os arquivos listados na coluna 'Duplicatas', mantendo o Canônico Eleito intocado e atualizando o `registry.json` para garantir zero órfãos e zero fantasmas."
    ])
    (docs_dir / "DEDUP_REMOVAL_PLAN.md").write_text("\n".join(plan_lines) + "\n", encoding="utf-8")
    print(f"✅ Gerado docs/DEDUP_REMOVAL_PLAN.md ({len(exact_duplicates)} grupos documentados).")

if __name__ == "__main__":
    main()
