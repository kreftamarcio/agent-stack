#!/usr/bin/env python3
"""
verify_extraction_and_consolidation.py — Automated Verification Suite
Ensures that all extraction operations satisfy strict invariants and quality gates.
"""

import os
import sys
import json

WORKSPACE = "/home/marcio/Downloads/Hyper"
MASTER_DIR = os.path.join(WORKSPACE, "all_extracted_skills")

def assert_gate(condition: bool, message: str):
    if not condition:
        print(f"[FAIL] {message}")
        sys.exit(1)
    else:
        print(f"[PASS] {message}")

def main():
    print("=== INICIANDO SUÍTE DE TESTES E AUDITORIA AUTOMATIZADA ===")
    
    # 1. Test Context7 Completeness
    cat_context7 = os.path.join(WORKSPACE, "context7_skills/catalog.json")
    assert_gate(os.path.exists(cat_context7), "Context7 catalog.json existe")
    with open(cat_context7, "r", encoding="utf-8") as f:
        c7_data = json.load(f)
    valid_c7 = c7_data.get("valid_skills", [])
    c7_dirs = [d for d in os.listdir(os.path.join(WORKSPACE, "context7_skills")) 
               if os.path.isdir(os.path.join(WORKSPACE, "context7_skills", d))]
    assert_gate(len(c7_dirs) >= len(valid_c7), f"Context7 100% extraído: {len(c7_dirs)}/{len(valid_c7)} diretórios")

    # 2. Test Last Agents Extraction
    last_dir = os.path.join(WORKSPACE, "last/extracted_skills")
    assert_gate(os.path.exists(last_dir), "last/extracted_skills existe")
    last_skills = [d for d in os.listdir(last_dir) if os.path.isdir(os.path.join(last_dir, d))]
    assert_gate(len(last_skills) == 7, f"Agentes em last/ têm exatamente 7 skills extraídas (encontrado: {len(last_skills)})")

    # 3. Test Q1Eval Extraction
    eval_dir = os.path.join(WORKSPACE, "q1eval/extracted_skills")
    assert_gate(os.path.exists(eval_dir), "q1eval/extracted_skills existe")
    eval_skills = [d for d in os.listdir(eval_dir) if os.path.isdir(os.path.join(eval_dir, d))]
    assert_gate(len(eval_skills) == 35, f"q1eval tem exatamente 35 skills extraídas (encontrado: {len(eval_skills)})")

    # 4. Test Master Catalog JSON
    master_cat_file = os.path.join(MASTER_DIR, "MASTER_CATALOG.json")
    assert_gate(os.path.exists(master_cat_file), "MASTER_CATALOG.json existe")
    with open(master_cat_file, "r", encoding="utf-8") as f:
        master_data = json.load(f)
    total_skills = master_data.get("total_skills", 0)
    assert_gate(total_skills == 9655, f"MASTER_CATALOG possui exatamente 9.655 skills indexadas (encontrado: {total_skills})")

    # 5. Test Master Summary JSON
    summary_file = os.path.join(MASTER_DIR, "MASTER_CATALOG_SUMMARY.json")
    assert_gate(os.path.exists(summary_file), "MASTER_CATALOG_SUMMARY.json existe")
    with open(summary_file, "r", encoding="utf-8") as f:
        summary_data = json.load(f)
    domains = summary_data.get("canonical_domains", {})
    assert_gate(len(domains) == 8, f"Exatamente 8 domínios canônicos configurados (encontrado: {len(domains)})")

    # 6. Test Master Index & Categories Markdown
    index_md = os.path.join(MASTER_DIR, "MASTER_INDEX.md")
    assert_gate(os.path.exists(index_md) and os.path.getsize(index_md) > 5000, "MASTER_INDEX.md íntegro e populado")
    cat_md = os.path.join(MASTER_DIR, "CATEGORIES_INDEX.md")
    assert_gate(os.path.exists(cat_md) and os.path.getsize(cat_md) > 10000, "CATEGORIES_INDEX.md íntegro e populado")

    # 7. Check Collections directory integrity
    col_dir = os.path.join(MASTER_DIR, "collections")
    assert_gate(os.path.exists(col_dir), "Diretório collections existe")
    cols = os.listdir(col_dir)
    assert_gate(len(cols) == 8, f"Exatamente 8 coleções materializadas em collections/ (encontrado: {len(cols)})")

    # 8. Spot check files
    sample_skills = [
        "q1_canonical/anti-hallucination-doubt-driven/SKILL.md",
        "agents_last/web-design-systems-wcag-accessibility-gates-and-core-web-vitals-budgets-in-ci/SKILL.md",
        "official_providers/mcp-builder/SKILL.md",
        "context7_verified/agentation/SKILL.md",
        "eval_harness/s0-nucleo-q1/SKILL.md"
    ]
    for sp in sample_skills:
        full_sp = os.path.join(col_dir, sp)
        assert_gate(os.path.exists(full_sp) and os.path.getsize(full_sp) > 50, f"Amostra íntegra: {sp} ({os.path.getsize(full_sp)} bytes)")

    print("\n[✓] TODOS OS 8 TESTES E INVARIANTES PASSARAM COM 100% DE SUCESSO!")

if __name__ == "__main__":
    main()
