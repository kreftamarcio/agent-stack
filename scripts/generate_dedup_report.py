#!/usr/bin/env python3
"""
PR 3: Declared Deduplication Audit & Variants Review
Identifies identical content hashes (true duplicates) and name-level variants with differing content.
Outputs:
- .agents/skills/index/duplicates.json
- docs/DEDUP_REMOVAL_PLAN.md
- docs/VARIANTS_MANUAL_REVIEW.md
ZERO deletions performed in this step.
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

def describe_variant_diff(p1: pathlib.Path, p2: pathlib.Path) -> str:
    t1 = p1.read_text(encoding="utf-8", errors="ignore")
    t2 = p2.read_text(encoding="utf-8", errors="ignore")
    s1, s2 = len(t1), len(t2)
    l1, l2 = len(t1.splitlines()), len(t2.splitlines())
    
    diff_chars = abs(s1 - s2)
    has_test1 = "test" in t1.lower()
    has_test2 = "test" in t2.lower()
    
    if diff_chars == 0:
        return f"Conteúdo com formatação/espaçamento alternativo ({l1} vs {l2} linhas)."
    elif diff_chars < 200:
        return f"Variação menor de texto ({s1}b vs {s2}b, diferença de {diff_chars} bytes)."
    else:
        extra = " com testes/exemplos adicionais" if (has_test2 and not has_test1) else ""
        return f"Variação substancial de escopo ({s1}b/{l1}L vs {s2}b/{l2}L){extra}."

def main():
    skills_dir = pathlib.Path(".agents/skills")
    index_dir = skills_dir / "index"
    docs_dir = pathlib.Path("docs")

    index_dir.mkdir(parents=True, exist_ok=True)
    docs_dir.mkdir(parents=True, exist_ok=True)

    print("🔍 Varrendo todos os SKILL.md em .agents/skills...")
    hash_groups = defaultdict(list)
    name_groups = defaultdict(list)
    path_to_obj = {}

    for p in sorted(skills_dir.rglob("SKILL.md")):
        text = p.read_text(encoding="utf-8", errors="ignore")
        norm = normalize_text(text)
        h = hashlib.sha256(norm.encode("utf-8")).hexdigest()
        rel_path = "skills/" + p.relative_to(skills_dir).as_posix()
        
        # Base name/slug extraction
        folder_name = p.parent.name
        slug = HASH_SUFFIX_RE.sub("", folder_name)
        # Also clean leading prefix digits like 001-
        clean_slug = re.sub(r"^\d{3,4}-", "", slug)

        hash_groups[h].append((rel_path, p))
        name_groups[clean_slug].append((rel_path, p, h))
        path_to_obj[rel_path] = p

    # 1. Identificar Duplicatas Exatas (mesmo hash)
    exact_duplicates = []
    total_redundant_files = 0

    for h, items in sorted(hash_groups.items()):
        if len(items) > 1:
            paths = [item[0] for item in items]
            canon, dups = elect_canonical(paths)
            total_redundant_files += len(dups)
            exact_duplicates.append({
                "canonico": canon,
                "duplicatas": dups,
                "hashCompartilhado": h,
                "acaoProposta": "DELETAR_APOS_APROVACAO_DO_USUARIO (preservar apenas o canônico)"
            })

    duplicates_file = index_dir / "duplicates.json"
    duplicates_file.write_text(json.dumps(exact_duplicates, indent=2, ensure_ascii=False), encoding="utf-8")
    print(f"✅ Gerado {duplicates_file} com {len(exact_duplicates)} grupos e {total_redundant_files} arquivos redundantes.")

    # 2. Identificar Variantes (mesmo nome/slug, hashes distintos)
    variants = []
    for slug, items in sorted(name_groups.items()):
        unique_hashes = set(item[2] for item in items)
        if len(unique_hashes) > 1:
            # Temos variantes com hashes distintos
            variants.append({
                "slug": slug,
                "itens": items
            })

    # 3. Gerar docs/DEDUP_REMOVAL_PLAN.md
    plan_lines = [
        "# 📋 Plano de Deduplicação Declarada — sheenabrantleybfl8f-png/ski",
        "",
        "> **Aviso de Conformidade:** NENHUM arquivo foi apagado neste PR.",
        "> Todas as remoções abaixo dependem de aprovação item a item.",
        "",
        f"- **Grupos com Conteúdo Idêntico (SHA-256 normalizado):** {len(exact_duplicates)}",
        f"- **Total de Arquivos Redundantes Propostos para Remoção:** {total_redundant_files}",
        "",
        "## 📑 Lista de Grupos de Duplicatas Confirmadas por Hash",
        "",
        "| # | Canônico Eleito | Duplicatas Propostas para Remoção | SHA-256 Curto |",
        "| :-: | :--- | :--- | :---: |"
    ]
    for idx, g in enumerate(exact_duplicates, 1):
        dups_str = "<br>".join([f"`{d}`" for d in g["duplicatas"]])
        plan_lines.append(f"| {idx} | `{g['canonico']}` | {dups_str} | `{g['hashCompartilhado'][:12]}...` |")

    plan_lines.extend([
        "",
        "## 🛠️ Procedimento de Execução Pós-Aprovação",
        "Após o seu 'de acordo', um script removerá unicamente os arquivos listados na coluna 'Duplicatas', mantendo o Canônico Eleito intocado e atualizando o `registry.json` para garantir zero órfãos e zero fantasmas."
    ])
    (docs_dir / "DEDUP_REMOVAL_PLAN.md").write_text("\n".join(plan_lines) + "\n", encoding="utf-8")

    # 4. Gerar docs/VARIANTS_MANUAL_REVIEW.md
    variant_lines = [
        "# 🔍 Revisão Manual de Variantes (Hashes Diferentes)",
        "",
        "> **Diretriz Imutável:** Hash diferente NÃO é duplicata. É variante e deve ser mantida ou mesclada com critério humano.",
        "",
        f"- **Total de Grupos de Variantes Identificados:** {len(variants)}",
        "",
        "| Slug Base | Variantes Encontradas | Comparativo Sintético em 1 Linha |",
        "| :--- | :--- | :--- |"
    ]
    for v in variants:
        v_paths = [item[0] for item in v["itens"]]
        p1 = v["itens"][0][1]
        p2 = v["itens"][1][1]
        diff_desc = describe_variant_diff(p1, p2)
        paths_str = "<br>".join([f"`{p}`" for p in v_paths])
        variant_lines.append(f"| **`{v['slug']}`** | {paths_str} | {diff_desc} |")

    (docs_dir / "VARIANTS_MANUAL_REVIEW.md").write_text("\n".join(variant_lines) + "\n", encoding="utf-8")
    print(f"✅ Gerados docs/DEDUP_REMOVAL_PLAN.md e docs/VARIANTS_MANUAL_REVIEW.md ({len(variants)} grupos de variantes).")

if __name__ == "__main__":
    main()
