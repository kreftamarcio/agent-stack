#!/usr/bin/env python3
"""
Q1 AGENT STACK — REPOSITORY CONSOLIDATION & MONOREPO MIGRATION ENGINE
======================================================================
Automates the end-to-end consolidation of individual micro-repositories 
into the unified @q1digital/q1-agent-stack monorepo workspace.
"""

import os
import sys
import json
import shutil
import subprocess
from pathlib import Path

BASE_DIR = Path(__file__).resolve().parent.parent
PACKAGES_DIR = BASE_DIR / "packages"

DOMAIN_MAPPING = {
    # 1. Multi-Agent Systems & Orchestration
    "agents": [
        "swarm-coordinator",
        "agent-replay",
        "agent-sandbox",
        "agent-memory-index",
        "agent-memory",
        "agent-runtime",
        "multi-agent-orchestrator",
        "task-decomposer",
        "reflection-engine",
        "conversation-state-machine",
        "agent-handoff",
        "agent-rate-controller",
        "agent-persona-engine",
        "agent-telemetry",
        "decision-tree-agent",
        "agent-evaluator",
        "agent-marketplace",
        "agent-debugger",
        "self-improving-agent-runtime",
        "git-native-agent-state"
    ],
    # 2. Advanced RAG & Retrieval
    "rag": [
        "graph-rag",
        "hybrid-search",
        "hallucination-detector",
        "reranker-server",
        "chunk-optimizer",
        "knowledge-graph-builder",
        "document-parser",
        "query-rewriter",
        "citation-extractor",
        "multi-index-router",
        "retrieval-evaluator",
        "index-optimizer",
        "doc-deduplicator",
        "multimodal-rag",
        "parent-child-retriever",
        "conversational-retrieval",
        "incremental-indexer",
        "rag-benchmark-suite",
        "source-freshness-tracker"
    ],
    # 3. MLOps, AI Platforms & Feature Systems
    "mlops": [
        "feature-store",
        "pipeline-orchestrator",
        "model-monitor",
        "model-router",
        "experiment-tracker",
        "training-cluster",
        "data-versioning",
        "hyperparameter-search",
        "model-serving",
        "model-explainer",
        "batch-inference",
        "synthetic-data-gen",
        "llm-cost-calculator",
        "context-window-optimizer",
        "llm-quantizer",
        "tool-synthesizer",
        "vector-db-bench"
    ],
    # 4. Distributed Systems & Resilience
    "distributed": [
        "saga-orchestrator",
        "stream-processor",
        "rate-limiter-pro",
        "cache-invalidator",
        "stream-joiner",
        "schema-migrator",
        "data-lakehouse",
        "data-anonymizer",
        "data-sampling"
    ],
    # 5. Security & DevSecOps
    "security": [
        "agent-supply-chain-firewall",
        "q1-agent-adversarial-bench",
        "threat-modeler",
        "policy-engine",
        "audit-chain",
        "secret-rotation",
        "input-sanitizer",
        "honeypot-framework",
        "oauth-server",
        "encryption-at-rest",
        "jwt-toolkit",
        "vulnerability-scanner",
        "cert-manager",
        "data-reconciler"
    ],
    # 6. Native Plugins & Extensions
    "plugins": [
        "instaantigravity"
    ],
    # 7. Enterprise Applications & Fullstack Engines
    "apps": [
        "tacoclip"
    ]
}

def run_command(cmd, cwd=None, check=True):
    res = subprocess.run(cmd, cwd=cwd, shell=True, capture_output=True, text=True)
    if check and res.returncode != 0:
        print(f"[-] Command failed: {cmd}\nStderr: {res.stderr.strip()}")
        return None
    return res.stdout.strip()

def consolidate_repository(domain, repo_name):
    target_dir = PACKAGES_DIR / domain / repo_name
    print(f"\n[*] Processing [{domain}] -> {repo_name}...")
    
    if target_dir.exists():
        print(f"  [i] Target directory already exists: {target_dir}")
        return True
    
    temp_dir = BASE_DIR / "scratch_clones" / repo_name
    temp_dir.parent.mkdir(parents=True, exist_ok=True)
    if temp_dir.exists():
        shutil.rmtree(temp_dir)
        
    clone_url = f"https://github.com/sheenabrantleybfl8f-png/{repo_name}.git"
    print(f"  [>] Cloning {clone_url}...")
    out = run_command(f"gh repo clone sheenabrantleybfl8f-png/{repo_name} {temp_dir}", check=False)
    
    if not temp_dir.exists() or not (temp_dir / ".git").exists():
        print(f"  [-] Failed to clone {repo_name}. Skipping.")
        return False
        
    # Remove inner .git and github workflows to unify under monorepo
    if (temp_dir / ".git").exists():
        shutil.rmtree(temp_dir / ".git")
    if (temp_dir / ".github").exists():
        shutil.rmtree(temp_dir / ".github")
        
    # Standardize package.json if present
    pkg_json_path = temp_dir / "package.json"
    if pkg_json_path.exists():
        try:
            with open(pkg_json_path, "r", encoding="utf-8") as f:
                data = json.load(f)
            data["name"] = f"@q1digital/{repo_name}"
            data["version"] = data.get("version", "1.0.0")
            data["private"] = True
            with open(pkg_json_path, "w", encoding="utf-8") as f:
                json.dump(data, f, indent=2)
            print(f"  [+] Namespaced package to @q1digital/{repo_name}")
        except Exception as e:
            print(f"  [!] Could not rewrite package.json: {e}")

    target_dir.parent.mkdir(parents=True, exist_ok=True)
    shutil.move(str(temp_dir), str(target_dir))
    print(f"  [+] Successfully imported into packages/{domain}/{repo_name}")
    return True

def generate_manifest():
    manifest_path = BASE_DIR / "PACKAGES_MANIFEST.md"
    print(f"\n[*] Generating {manifest_path}...")
    
    lines = [
        "# Q1 Agent Stack — Unified Monorepo Packages Manifest",
        "",
        "Este documento cataloga todos os módulos, bibliotecas e agentes unificados dentro da arquitetura Monorepo do **Q1 Agent Stack** (`@q1digital/q1-agent-stack`).",
        "",
        "## Estrutura de Domínios",
        ""
    ]
    
    total_packages = 0
    for domain, repos in DOMAIN_MAPPING.items():
        lines.append(f"### 📂 `packages/{domain}/` ({len(repos)} módulos)")
        lines.append("")
        lines.append("| Pacote | Nome Workspace | Descrição / Papel |")
        lines.append("|---|---|---|")
        
        for r in repos:
            pkg_dir = PACKAGES_DIR / domain / r
            desc = "Módulo de desenvolvimento integrado Q1"
            if pkg_dir.exists() and (pkg_dir / "package.json").exists():
                try:
                    with open(pkg_dir / "package.json", "r") as f:
                        data = json.load(f)
                        desc = data.get("description", desc)
                except:
                    pass
            lines.append(f"| [`{r}`](packages/{domain}/{r}) | `@q1digital/{r}` | {desc} |")
            total_packages += 1
        lines.append("")
        
    lines.append(f"**Total de Módulos Mapeados:** {total_packages}\n")
    
    with open(manifest_path, "w", encoding="utf-8") as f:
        f.write("\n".join(lines))
    print(f"[+] Manifest gerado com sucesso ({total_packages} pacotes mapeados).")

def main():
    print("===============================================================")
    print("   Q1 AGENT STACK — UNIFIED MONOREPO CONSOLIDATION ENGINE     ")
    print("===============================================================")
    
    for dom in DOMAIN_MAPPING.keys():
        (PACKAGES_DIR / dom).mkdir(parents=True, exist_ok=True)
        
    import_all = "--all" in sys.argv
    generate_only = "--manifest-only" in sys.argv
    
    if generate_only:
        generate_manifest()
        return

    if import_all:
        for domain, repos in DOMAIN_MAPPING.items():
            for repo_name in repos:
                consolidate_repository(domain, repo_name)
                
    generate_manifest()
    
    temp_dir = BASE_DIR / "scratch_clones"
    if temp_dir.exists():
        shutil.rmtree(temp_dir)
        
    print("\n[+] Operação concluída com sucesso.")

if __name__ == "__main__":
    main()
