#!/usr/bin/env python3
"""
Generate Sliced Index for ClickUp Brain / GitHub MCP
Requirements:
- Shards under 200 KB each
- MANIFEST.md under 8 KB
- Derived and regenerable from registry.json + disk hashes
- registry.json remains untouched
"""

import os
import json
import hashlib
import pathlib
from collections import defaultdict

MAX_SHARD_BYTES = 195 * 1024  # 195 KB safe margin below 200 KB
MAX_ITEMS_PER_SHARD = 750     # Keeps each shard around 100-140 KB

def compute_normalized_hash(file_path: pathlib.Path) -> str:
    try:
        text = file_path.read_text(encoding="utf-8", errors="ignore")
        norm = "\n".join([l.rstrip() for l in text.replace("\r\n", "\n").replace("\r", "\n").splitlines()]).strip()
        return hashlib.sha256(norm.encode("utf-8")).hexdigest()
    except Exception:
        return ""

def main():
    repo_root = pathlib.Path(".")
    skills_dir = repo_root / ".agents" / "skills"
    index_dir = skills_dir / "index"
    by_domain_dir = index_dir / "by-domain"
    by_status_dir = index_dir / "by-status"

    by_domain_dir.mkdir(parents=True, exist_ok=True)
    by_status_dir.mkdir(parents=True, exist_ok=True)

    print("📖 Reading .agents/skills/registry.json...")
    reg_path = skills_dir / "registry.json"
    reg = json.loads(reg_path.read_text(encoding="utf-8"))
    skills = reg.get("skills", [])
    print(f"Total skills to index: {len(skills)}")

    print("🔍 Indexing disk hashes...")
    disk_hashes = {}
    for p in skills_dir.rglob("SKILL.md"):
        rel_from_skills = p.relative_to(skills_dir).as_posix()
        h = compute_normalized_hash(p)
        disk_hashes[rel_from_skills] = h
        disk_hashes["skills/" + rel_from_skills] = h
        disk_hashes[p.as_posix()] = h

    # Group by domain and status
    by_domain = defaultdict(list)
    by_status = defaultdict(list)
    hubs_map = defaultdict(lambda: {"totalModulos": 0, "totalValidated": 0, "domains": set()})

    for s in skills:
        s_id = s.get("id", "")
        name = s.get("name", s_id)
        path_str = s.get("path", "")
        status = s.get("status", "unverified")
        domain = s.get("domain", "unknown")

        # Resolve hash
        h = disk_hashes.get(path_str, "")
        if not h:
            # Try prepending .agents/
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

        # Hub extraction from path (e.g. skills/<hub>/...)
        parts = path_str.split("/")
        hub = parts[1] if len(parts) > 1 else "root"
        hubs_map[hub]["totalModulos"] += 1
        if status == "validated":
            hubs_map[hub]["totalValidated"] += 1
        hubs_map[hub]["domains"].add(domain)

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

    # 3. Write hubs.json
    hubs_list = []
    for hub_name, data in sorted(hubs_map.items()):
        hubs_list.append({
            "hub": hub_name,
            "totalModulos": data["totalModulos"],
            "totalValidated": data["totalValidated"],
            "domains": sorted(list(data["domains"]))
        })
    hubs_file = index_dir / "hubs.json"
    hubs_content = json.dumps(hubs_list, indent=2, ensure_ascii=False)
    hubs_file.write_text(hubs_content, encoding="utf-8")
    print(f"\n🏢 hubs.json written: {len(hubs_list)} hubs ({hubs_file.stat().st_size / 1024:.1f} KB)")
    assert hubs_file.stat().st_size < MAX_SHARD_BYTES, "hubs.json exceeds 200KB!"

    # 4. Generate MANIFEST.md (< 8 KB)
    manifest_lines = [
        "# 🗺️ Skills Index Manifest — sheenabrantleybfl8f-png/ski",
        "",
        "> **Contrato de Leitura para Agentes (GitHub MCP):** Orçamento estrito de contexto.",
        "> **1 leitura de manifesto** (este arquivo) + **1 leitura de shard** + **até 3 SKILL.md** por turno.",
        "",
        f"- **Total de Skills Registradas:** {len(skills):,}",
        f"- **Total de Hubs:** {len(hubs_list)}",
        f"- **Tamanho deste Manifesto:** < 8 KB",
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
        "## 🏢 Mapa dos Hubs Principais",
        "Consulte [`hubs.json`](hubs.json) para o detalhamento estruturado.",
        "",
        "| Hub | Módulos | Validados | Domínios Principais |",
        "| :--- | :---: | :---: | :--- |"
    ])
    for h in hubs_list[:12]:
        doms = ", ".join(h["domains"][:3])
        manifest_lines.append(f"| `{h['hub']}` | {h['totalModulos']} | {h['totalValidated']} | {doms} |")
    if len(hubs_list) > 12:
        manifest_lines.append(f"| *... mais {len(hubs_list) - 12} hubs* | | | ver `hubs.json` |")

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

    print("\n✅ Todos os requisitos do PR 2 foram validados com sucesso!")

if __name__ == "__main__":
    main()
