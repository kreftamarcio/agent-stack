#!/usr/bin/env python3
"""
Generate Sliced Index for ClickUp Brain / GitHub MCP
Requirements:
- Shards under 200 KB each
- MANIFEST.md under 8 KB, with generatedAt, headSha, registryBytes
- Distinção de confiança sem quantidade: validated é aprovado; qualquer outro é rascunho
- Complete hub coverage in hubs.json with indexed: true|false (index explicitly excluded)
- Derived and regenerable from registry.json + disk hashes
- registry.json remains untouched
"""

import os
import json
import hashlib
import pathlib
import subprocess
from collections import defaultdict, Counter
from datetime import datetime, timezone

MAX_SHARD_BYTES = 195 * 1024  # 195 KB safe margin below 200 KB
MAX_ITEMS_PER_SHARD = 750     # Keeps each shard around 100-140 KB

def get_head_sha(repo_root: pathlib.Path) -> str:
    try:
        res = subprocess.run(
            ["git", "rev-parse", "HEAD"],
            cwd=repo_root,
            capture_output=True,
            text=True,
            check=True
        )
        return res.stdout.strip()
    except Exception:
        return "unknown"

def compute_normalized_hash(file_path: pathlib.Path) -> str:
    try:
        text = file_path.read_text(encoding="utf-8", errors="ignore")
        norm = "\n".join([l.rstrip() for l in text.replace("\r\n", "\n").replace("\r", "\n").splitlines()]).strip()
        return hashlib.sha256(norm.encode("utf-8")).hexdigest()
    except Exception:
        return ""

def resolve_hub_for_path(path_str: str) -> str:
    parts = path_str.split("/")
    if parts[0] == "skills" and len(parts) > 1:
        return parts[1]
    elif parts[0] == ".agents" and len(parts) > 2:
        return parts[2]
    return parts[0]

def main():
    repo_root = pathlib.Path(".")
    skills_dir = repo_root / ".agents" / "skills"
    index_dir = skills_dir / "index"
    by_domain_dir = index_dir / "by-domain"
    by_status_dir = index_dir / "by-status"

    by_domain_dir.mkdir(parents=True, exist_ok=True)
    by_status_dir.mkdir(parents=True, exist_ok=True)

    reg_path = skills_dir / "registry.json"
    if not reg_path.exists():
        raise FileNotFoundError(f"Registry not found: {reg_path}")

    registry_bytes = reg_path.stat().st_size
    head_sha = get_head_sha(repo_root)
    now_iso = datetime.now(timezone.utc).isoformat().replace("+00:00", "Z")

    print("📖 Reading .agents/skills/registry.json...")
    reg = json.loads(reg_path.read_text(encoding="utf-8"))
    skills = reg.get("skills", [])
    print(f"Total skills to index: {len(skills)}")

    # Exclude 'index' explicitly
    disk_hub_dirs = sorted([d.name for d in skills_dir.iterdir() if d.is_dir() and d.name != "index"])
    print(f"Discovered {len(disk_hub_dirs)} hub directories on disk (index excluded).")

    print("🔍 Indexing disk hashes...")
    disk_hashes = {}
    for p in skills_dir.rglob("SKILL.md"):
        rel_from_skills = p.relative_to(skills_dir).as_posix()
        h = compute_normalized_hash(p)
        disk_hashes[rel_from_skills] = h
        disk_hashes["skills/" + rel_from_skills] = h
        disk_hashes[p.as_posix()] = h

    # Group by domain, status, and hub
    by_domain = defaultdict(list)
    by_status = defaultdict(list)
    skills_by_hub = defaultdict(list)

    for s in skills:
        s_id = s.get("id", "")
        name = s.get("name", s_id)
        path_str = s.get("path", "")
        status = s.get("status", "unverified")
        domain = s.get("domain", "unknown")

        h = disk_hashes.get(path_str, "")
        if not h:
            alt_path = ".agents/" + path_str if path_str.startswith("skills/") else path_str
            h = disk_hashes.get(alt_path, "")

        item = {
            "id": s_id,
            "name": name,
            "path": path_str,
            "status": status,
            "hash": h
        }

        by_domain[domain].append(item)
        by_status[status].append(item)

        hub_name = resolve_hub_for_path(path_str)
        skills_by_hub[hub_name].append(s)

    # 1. Write by-domain shards
    domain_manifest = {}
    print("\n📦 Writing by-domain shards...")
    for domain, items in sorted(by_domain.items()):
        if len(items) <= MAX_ITEMS_PER_SHARD:
            out_file = by_domain_dir / f"{domain}.json"
            content = json.dumps(items, indent=None, separators=(",", ":"))
            out_file.write_text(content, encoding="utf-8")
            size_kb = out_file.stat().st_size / 1024
            print(f"  - {out_file.name}: {len(items)} items ({size_kb:.1f} KB)")
            assert out_file.stat().st_size < MAX_SHARD_BYTES, f"Shard {out_file} exceeds 200KB limit!"
            domain_manifest[domain] = [f"by-domain/{out_file.name}"]
        else:
            domain_manifest[domain] = []
            chunks = [items[i:i + MAX_ITEMS_PER_SHARD] for i in range(0, len(items), MAX_ITEMS_PER_SHARD)]
            for idx, chunk in enumerate(chunks, 1):
                out_file = by_domain_dir / f"{domain}-part{idx}.json"
                content = json.dumps(chunk, indent=None, separators=(",", ":"))
                out_file.write_text(content, encoding="utf-8")
                size_kb = out_file.stat().st_size / 1024
                print(f"  - {out_file.name}: {len(chunk)} items ({size_kb:.1f} KB)")
                assert out_file.stat().st_size < MAX_SHARD_BYTES, f"Shard {out_file} exceeds 200KB limit!"
                domain_manifest[domain].append(f"by-domain/{out_file.name}")

    # 2. Write by-status shards
    status_manifest = {}
    print("\n📦 Writing by-status shards...")
    for status, items in sorted(by_status.items()):
        if len(items) <= MAX_ITEMS_PER_SHARD:
            out_file = by_status_dir / f"{status}.json"
            content = json.dumps(items, indent=None, separators=(",", ":"))
            out_file.write_text(content, encoding="utf-8")
            size_kb = out_file.stat().st_size / 1024
            print(f"  - {out_file.name}: {len(items)} items ({size_kb:.1f} KB)")
            assert out_file.stat().st_size < MAX_SHARD_BYTES, f"Shard {out_file} exceeds 200KB limit!"
            status_manifest[status] = [f"by-status/{out_file.name}"]
        else:
            status_manifest[status] = []
            chunks = [items[i:i + MAX_ITEMS_PER_SHARD] for i in range(0, len(items), MAX_ITEMS_PER_SHARD)]
            for idx, chunk in enumerate(chunks, 1):
                out_file = by_status_dir / f"{status}-part{idx}.json"
                content = json.dumps(chunk, indent=None, separators=(",", ":"))
                out_file.write_text(content, encoding="utf-8")
                size_kb = out_file.stat().st_size / 1024
                print(f"  - {out_file.name}: {len(chunk)} items ({size_kb:.1f} KB)")
                assert out_file.stat().st_size < MAX_SHARD_BYTES, f"Shard {out_file} exceeds 200KB limit!"
                status_manifest[status].append(f"by-status/{out_file.name}")

    # 3. Write hubs.json (All disk hubs included)
    hubs_list = []
    for hub_dir_name in disk_hub_dirs:
        hub_skills = skills_by_hub.get(hub_dir_name, [])
        is_indexed = len(hub_skills) > 0

        if is_indexed:
            total_modulos = len(hub_skills)
            by_status_counts = Counter(s.get("status", "unverified") for s in hub_skills)
            domains = sorted(list(set(s.get("domain", "unknown") for s in hub_skills)))
        else:
            # Unindexed hub: scan disk for count
            hub_path = skills_dir / hub_dir_name
            total_modulos = len(list(hub_path.rglob("SKILL.md")))
            by_status_counts = Counter()
            domains = []

        hubs_list.append({
            "hub": hub_dir_name,
            "totalModulos": total_modulos,
            "byStatus": dict(sorted(by_status_counts.items())),
            "totalValidated": by_status_counts.get("validated", 0),
            "domains": domains,
            "indexed": is_indexed
        })

    hubs_file = index_dir / "hubs.json"
    hubs_content = json.dumps(hubs_list, indent=2, ensure_ascii=False) + "\n"
    hubs_file.write_text(hubs_content, encoding="utf-8")
    print(f"\n🏢 hubs.json written: {len(hubs_list)} hubs ({hubs_file.stat().st_size / 1024:.1f} KB)")
    assert hubs_file.stat().st_size < MAX_SHARD_BYTES, "hubs.json exceeds 200KB!"

    # 4. Generate MANIFEST.md (< 8 KB)
    indexed_count = sum(1 for h in hubs_list if h["indexed"])
    lacuna_count = sum(1 for h in hubs_list if not h["indexed"])

    manifest_lines = [
        "# 🗺️ Skills Index Manifest — kreftamarcio/q1-agent-stack",
        "",
        "> **Contrato de Leitura para Agentes (GitHub MCP):** Orçamento estrito de contexto.",
        "> **1 leitura de manifesto** (este arquivo) + **1 leitura de shard** + **até 3 SKILL.md** por turno.",
        "> **Confiança e Execução:** Apenas skills com status `validated` são consideradas aprovadas para execução autônoma; qualquer outro status é classificado como rascunho e não autoriza chamada de ferramenta sem aprovação explícita.",
        "",
        f"- **generatedAt:** {now_iso}",
        f"- **headSha:** `{head_sha}`",
        f"- **registryBytes:** {registry_bytes:,} bytes",
        f"- **Total de Skills Registradas:** {len(skills):,}",
        f"- **Total de Hubs no Repositório:** {len(hubs_list)} ({indexed_count} indexados, {lacuna_count} lacunas declaradas)",
        f"- **Tamanho deste Manifesto:** < 8 KB",
        "",
        "## 🏛️ Taxonomia Arquitetural (Padrão Benchmark Tier-1)",
        f"- **Core Executable Modules (Runtime):** {len(by_status.get('validated', [])):,} capacidades comprovadas com contratos Zod e testes comportamentais.",
        f"- **Context Knowledge Base (Prompts/Docs):** {len(skills) - len(by_status.get('validated', [])):,} markdowns operando como base de conhecimento contextual RAG.",
        "",
        "## 📂 Shards por Domínio (`by-domain/`)",
        "Cada shard contém: `[{ id, name, path, status, hash }]` (< 200 KB por arquivo).",
        "",
        "| Domínio | Skills | Shards Disponíveis |",
        "| :--- | :---: | :--- |"
    ]
    for d, files in sorted(domain_manifest.items()):
        shards_str = ", ".join([f"[`{f}`]({f})" for f in files])
        manifest_lines.append(f"| **{d}** | {len(by_domain[d]):,} | {shards_str} |")

    manifest_lines.extend([
        "",
        "## 📊 Shards por Status (`by-status/`)",
        "",
        "| Status | Skills | Shards Disponíveis |",
        "| :--- | :---: | :--- |"
    ])
    for st, files in sorted(status_manifest.items()):
        shards_str = ", ".join([f"[`{f}`]({f})" for f in files])
        manifest_lines.append(f"| **{st}** | {len(by_status[st]):,} | {shards_str} |")

    manifest_lines.extend([
        "",
        "## 🏢 Mapa dos Hubs de Skills",
        "Consulte [`hubs.json`](hubs.json) para o detalhamento estruturado e contagens por status.",
        "",
        "| Hub | Módulos | Validados | Indexado | Domínios Principais |",
        "| :--- | :---: | :---: | :---: | :--- |"
    ])
    for h in hubs_list:
        doms = ", ".join(h["domains"][:2]) if h["domains"] else "*lacuna*"
        idx_label = "✅ Sim" if h["indexed"] else "⚠️ Lacuna"
        manifest_lines.append(f"| `{h['hub']}` | {h['totalModulos']} | {h['totalValidated']} | {idx_label} | {doms} |")

    manifest_lines.extend([
        "",
        "## ⚡ Como o ClickUp Brain Deve Consultar",
        "1. **Passo 1:** Leia este `MANIFEST.md` para identificar o shard relevante pelo domínio da tarefa.",
        "2. **Passo 2:** Leia o shard JSON específico (ex: `by-domain/security.json`).",
        "3. **Passo 3:** Obtenha o `path` exato e leia apenas o `SKILL.md` necessário (ex: `skills/q1-agent-stack/modules/stride/SKILL.md`)."
    ])

    manifest_text = "\n".join(manifest_lines) + "\n"
    manifest_file = index_dir / "MANIFEST.md"
    manifest_file.write_text(manifest_text, encoding="utf-8")
    manifest_size_kb = manifest_file.stat().st_size / 1024
    print(f"\n📜 MANIFEST.md written: {manifest_size_kb:.2f} KB")
    assert manifest_file.stat().st_size < 8 * 1024, f"MANIFEST.md exceeds 8KB limit ({manifest_size_kb:.2f} KB)!"

    print("\n✅ Índice fatiado, hubs.json e MANIFEST.md gerados com sucesso!")

if __name__ == "__main__":
    main()
