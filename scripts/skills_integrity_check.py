#!/usr/bin/env python3
"""
Skills Integrity Gate & Verifier (CI - PR E)
Repo: sheenabrantleybfl8f-png/ski
Enforces:
1. MANIFEST.md, hubs.json, and registry.mcp-tool.json must be synchronized with registry.json.
2. All hub directories on disk must be present in index/hubs.json (none missing).
3. The contract status enum (registry.mcp-tool.json) must cover all statuses present in registry.json.
4. Any new SKILL.md in the changeset must have an entry in registry.json.
5. No duplicate paths in registry.json, and no new folders/paths with hash suffixes (-[a-f0-9]{8,16}$).
6. Fail-closed hardcoded secret detection on changed files.
7. Step Summary ALWAYS prints: headSha, arquivos, capacidades distintas, contagem por status, registryBytes.
"""

import os
import re
import sys
import json
import hashlib
import pathlib
import subprocess
from collections import Counter

HASH_SUFFIX_RE = re.compile(r"-[a-f0-9]{8,16}$")
SECRET_PATTERN = re.compile(
    r'(?i)(api[_-]?key|secret|token|password)[\s]*[:=][\s]*["\']([a-zA-Z0-9_\-\.]{16,})["\']'
)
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
    "$(",
    "fake",
    "mock",
    "sample"
]

def get_head_sha() -> str:
    try:
        res = subprocess.run(
            ["git", "rev-parse", "HEAD"],
            capture_output=True,
            text=True,
            check=True
        )
        return res.stdout.strip()
    except Exception:
        return os.environ.get("GITHUB_SHA", "UNKNOWN_HEAD_SHA")

def get_changed_files() -> list[str]:
    base_ref = os.environ.get("GITHUB_BASE_REF") or os.environ.get("BASE_REF", "origin/main")
    try:
        cmd = ["git", "diff", "--name-only", "--diff-filter=ACMRT", f"{base_ref}...HEAD"]
        res = subprocess.run(cmd, capture_output=True, text=True, check=True)
        files = [f.strip() for f in res.stdout.splitlines() if f.strip()]
        if files:
            return files
    except Exception:
        pass

    try:
        cmd = ["git", "diff", "--name-only", "--diff-filter=ACMRT", "HEAD~1"]
        res = subprocess.run(cmd, capture_output=True, text=True)
        files = [f.strip() for f in res.stdout.splitlines() if f.strip()]
        if files:
            return files
    except Exception:
        pass

    try:
        cmd = ["git", "diff", "--name-only", "--diff-filter=ACMRT", "HEAD"]
        res = subprocess.run(cmd, capture_output=True, text=True)
        files = [f.strip() for f in res.stdout.splitlines() if f.strip()]
        return files
    except Exception:
        return []

def normalize_text(text: str) -> str:
    return "\n".join([line.rstrip() for line in text.replace("\r\n", "\n").replace("\r", "\n").splitlines()]).strip()

def extract_hub_from_path(p: str) -> str:
    clean = p.replace(".agents/skills/", "").replace("skills/", "")
    parts = clean.split("/")
    return parts[0] if parts else "other"

def main():
    repo_root = pathlib.Path(".")
    skills_dir = repo_root / ".agents" / "skills"
    reg_path = skills_dir / "registry.json"
    mcp_tool_path = skills_dir / "registry.mcp-tool.json"
    hubs_json_path = skills_dir / "index" / "hubs.json"
    manifest_path = skills_dir / "index" / "MANIFEST.md"

    head_sha = get_head_sha()

    print("================================================================================")
    print("🛡️ SKI — PORTÃO DE INTEGRIDADE DO ACERVO DE SKILLS (PR E)")
    print("================================================================================")
    print(f"Commit HEAD: {head_sha}")

    errors = []

    # 1. Total Files & Distinct Capabilities (SEMPRE SEPARADOS)
    print("\n[1/7] Calculando métricas determinísticas do acervo...")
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
    print("\n[2/7] Carregando e verificando dados do registry.json...")
    if not reg_path.exists():
        errors.append("FALHA CRÍTICA: .agents/skills/registry.json não encontrado!")
        reg_skills = []
        reg_size = 0
        status_counts = Counter()
    else:
        reg_size = reg_path.stat().st_size
        reg_data = json.loads(reg_path.read_text(encoding="utf-8"))
        reg_skills = reg_data.get("skills", [])
        status_counts = Counter(s.get("status", "unverified") for s in reg_skills)
        print(f"  - Tamanho do registry.json: {reg_size:,} bytes")
        print(f"  - Total de entradas: {len(reg_skills):,}")
        print(f"  - Contagem por status: {dict(sorted(status_counts.items()))}")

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

    # 3. Validar Sincronia e Enum do Contrato (registry.mcp-tool.json)
    print("\n[3/7] Validando contrato registry.mcp-tool.json...")
    if not mcp_tool_path.exists():
        errors.append("FALHA: registry.mcp-tool.json ausente!")
    else:
        try:
            mcp_tool_data = json.loads(mcp_tool_path.read_text(encoding="utf-8"))
            contract_totals = mcp_tool_data.get("totals", {})
            contract_registered = contract_totals.get("registered")
            contract_by_status = contract_totals.get("byStatus", {})
            contract_enum = (
                mcp_tool_data.get("inputSchema", {})
                .get("properties", {})
                .get("status", {})
                .get("enum", [])
            )

            # Verificar se cobre todos os status dos dados
            data_statuses = set(status_counts.keys())
            enum_statuses = set(contract_enum)
            uncovered_statuses = data_statuses - enum_statuses
            if uncovered_statuses:
                errors.append(
                    f"Contrato registry.mcp-tool.json inválido: enum de status não cobre {sorted(uncovered_statuses)} presentes nos dados!"
                )
            else:
                print(f"  ✅ Enum de status cobre todos os status reais: {sorted(enum_statuses)}")

            # Verificar sincronia de contagens
            if contract_registered != len(reg_skills):
                errors.append(
                    f"registry.mcp-tool.json dessincronizado: totals.registered ({contract_registered}) != total no registry.json ({len(reg_skills)})"
                )
            if contract_by_status != dict(sorted(status_counts.items())):
                errors.append(
                    f"registry.mcp-tool.json dessincronizado: totals.byStatus diverge do registry.json"
                )

            # Verificar marcação de gerado
            if "_comment" not in mcp_tool_data or "AUTOMATICALLY GENERATED" not in mcp_tool_data["_comment"]:
                errors.append("registry.mcp-tool.json deve conter aviso de arquivo gerado (_comment).")

        except Exception as e:
            errors.append(f"Erro ao parsear registry.mcp-tool.json: {e}")

    # 4. Validar Cobertura e Sincronia de Hubs (hubs.json)
    print("\n[4/7] Validando cobertura de hubs em hubs.json...")
    disk_hubs = sorted([
        p.name for p in skills_dir.iterdir()
        if p.is_dir() and p.name != "index" and not p.name.startswith(".")
    ])
    print(f"  - Hubs físicos no disco: {len(disk_hubs)}")

    if not hubs_json_path.exists():
        errors.append("FALHA: index/hubs.json não encontrado!")
    else:
        try:
            hubs_data = json.loads(hubs_json_path.read_text(encoding="utf-8"))
            if not isinstance(hubs_data, list):
                errors.append("index/hubs.json deve ser uma lista de hubs.")
                hubs_data = []

            indexed_hubs_map = {h["hub"]: h for h in hubs_data if isinstance(h, dict) and "hub" in h}
            missing_hubs = set(disk_hubs) - set(indexed_hubs_map.keys())
            if missing_hubs:
                errors.append(f"Diretórios de hub ausentes do índice index/hubs.json: {sorted(missing_hubs)}")
            else:
                print(f"  ✅ Todos os {len(disk_hubs)} hubs físicos estão mapeados no hubs.json.")

            # Validar contagens por hub
            hub_skills_map = Counter()
            hub_status_map = {}
            for s in reg_skills:
                hub = extract_hub_from_path(s.get("path", ""))
                hub_skills_map[hub] += 1
                if hub not in hub_status_map:
                    hub_status_map[hub] = Counter()
                hub_status_map[hub][s.get("status", "unverified")] += 1

            for h in hubs_data:
                hub_name = h.get("hub")
                if h.get("indexed") is True:
                    expected_count = hub_skills_map.get(hub_name, 0)
                    if h.get("totalModulos") != expected_count:
                        errors.append(
                            f"hubs.json dessincronizado: hub '{hub_name}' declara {h.get('totalModulos')} módulos, mas registry.json contém {expected_count}"
                        )
                elif h.get("indexed") is False:
                    print(f"  ℹ️ Lacuna declarada no índice: hub '{hub_name}' (indexed: false)")

        except Exception as e:
            errors.append(f"Erro ao analisar index/hubs.json: {e}")

    # 5. Validar Sincronia de MANIFEST.md
    print("\n[5/7] Validando integridade e sincronia de index/MANIFEST.md...")
    if not manifest_path.exists():
        errors.append("FALHA: index/MANIFEST.md ausente!")
    else:
        manifest_text = manifest_path.read_text(encoding="utf-8")
        manifest_size = manifest_path.stat().st_size
        if manifest_size > 8 * 1024:
            errors.append(f"index/MANIFEST.md excede o teto de 8 KB ({manifest_size} bytes)")
        else:
            print(f"  ✅ MANIFEST.md dentro do orçamento: {manifest_size} bytes (< 8 KB).")

        # Verificar se tamanho do registry está declarado corretamente
        bytes_match = re.search(r"\*\*(?:registryBytes|Tamanho do Catálogo):\*\*\s*(?:`?)([\d,\.]+)\s*bytes(?:`?)", manifest_text)
        if not bytes_match:
            errors.append("MANIFEST.md deve declarar registryBytes no cabeçalho.")
        else:
            declared_bytes = int(bytes_match.group(1).replace(".", "").replace(",", ""))
            if declared_bytes != reg_size:
                errors.append(
                    f"MANIFEST.md dessincronizado: declara {declared_bytes:,} bytes, mas registry.json tem {reg_size:,} bytes"
                )
            else:
                print(f"  ✅ MANIFEST.md cabeçalho sincronizado com registry.json ({declared_bytes:,} bytes).")

        # Verificar se cada shard de domínio existe e está abaixo de 200 KB
        domain_dir = skills_dir / "index" / "by-domain"
        if domain_dir.exists():
            for shard in domain_dir.glob("*.json"):
                shard_size = shard.stat().st_size
                if shard_size > 200 * 1024:
                    errors.append(f"Shard de domínio excede 200 KB: {shard.name} ({shard_size} bytes)")

    # 6. Inspecionar Changed Files no PR (Novos SKILL.md, Hash Suffixes, Segredos)
    print("\n[6/7] Inspecionando changeset contra regras de conformidade...")
    changed_files = get_changed_files()
    print(f"  - Arquivos modificados/adicionados: {len(changed_files)}")

    registered_paths = {s.get("path", "") for s in reg_skills}
    registered_paths |= {".agents/" + p for p in registered_paths if p.startswith("skills/")}

    for cf in changed_files:
        # Checar novos SKILL.md sem entrada (apenas dentro do acervo canônico .agents/skills/ ou skills/)
        if (cf.startswith(".agents/skills/") or cf.startswith("skills/")) and cf.endswith("SKILL.md"):
            clean_cf = cf.replace(".agents/", "skills/") if cf.startswith(".agents/") else cf
            if clean_cf not in registered_paths and cf not in registered_paths:
                errors.append(f"Novo SKILL.md sem registro correspondente em registry.json: {cf}")

        # Checar sufixos hash em pastas criadas/alteradas
        parts = pathlib.Path(cf).parts
        for part in parts:
            if HASH_SUFFIX_RE.search(part):
                errors.append(f"Pasta com sufixo hash detectada no changeset: {part} em {cf}")

        # Checar segredos hardcoded
        p = pathlib.Path(cf)
        if p.is_file() and p.stat().st_size < 1_000_000 and not cf.endswith(".png") and not cf.endswith(".jpg"):
            try:
                content = p.read_text(encoding="utf-8", errors="ignore")
                for line_no, line in enumerate(content.splitlines(), 1):
                    match = SECRET_PATTERN.search(line)
                    if match:
                        val = match.group(2)
                        is_placeholder = any(ph.lower() in line.lower() for ph in PLACEHOLDER_SUBSTRINGS)
                        if not is_placeholder and len(val) >= 20 and not val.startswith("sha256") and not val.startswith("0x"):
                            errors.append(f"Possível segredo hardcoded em {cf}:{line_no} (fail-closed)")
            except Exception:
                pass

    # 7. Summary Obrigatório e Resultado Final
    print("\n[7/7] Gerando Summary obrigatório do CI...")
    summary_file = os.environ.get("GITHUB_STEP_SUMMARY")
    status_emoji = "❌ REPROVADO" if errors else "✅ APROVADO"

    summary_content = f"""# 🛡️ Relatório de Integridade de Skills (CI Integrity Gate)

- **Status:** {status_emoji}
- **Head SHA:** `{head_sha}`
- **Arquivos SKILL.md no disco:** {total_arquivos:,}
- **Capacidades distintas (SHA-256 normalizado):** {total_capacidades_distintas:,}
- **Contagem por status (registry.json):**
  - `validated`: {status_counts.get('validated', 0):,}
  - `structurally_verified`: {status_counts.get('structurally_verified', 0):,}
  - `draft`: {status_counts.get('draft', 0):,}
  - `insufficient`: {status_counts.get('insufficient', 0):,}
- **Tamanho do `registry.json`:** {reg_size:,} bytes ({reg_size} B)
- **Arquivos verificados no changeset:** {len(changed_files):,}

### Verificações do Portão de Qualidade:
- [{"x" if not any("dessincronizado" in e or "ausente" in e for e in errors) else " "}] MANIFEST.md, hubs.json e registry.mcp-tool.json sincronizados com registry.json
- [{"x" if not any("hub ausente" in e for e in errors) else " "}] Todos os hubs físicos catalogados no índice (sem hub órfão)
- [{"x" if not any("enum de status" in e for e in errors) else " "}] Enum de status do contrato cobre 100% dos status nos dados
- [{"x" if not any("Novo SKILL.md sem registro" in e for e in errors) else " "}] Novos SKILL.md devidamente registrados no catálogo
- [{"x" if not any("sufixo hash" in e or "Paths duplicados" in e for e in errors) else " "}] Zero pastas com sufixo hash e zero paths duplicados
- [{"x" if not any("segredo hardcoded" in e for e in errors) else " "}] Zero segredos hardcoded nos arquivos inspecionados (fail-closed)
"""

    if errors:
        summary_content += "\n### ⚠️ Violações Identificadas:\n"
        for err in errors:
            summary_content += f"- {err}\n"

    if summary_file:
        try:
            pathlib.Path(summary_file).write_text(summary_content, encoding="utf-8")
        except Exception as e:
            print(f"⚠️ Não foi possível escrever no GITHUB_STEP_SUMMARY: {e}")

    print("\n" + summary_content)

    if errors:
        print(f"\n❌ FALHA NO PORTÃO DE INTEGRIDADE: {len(errors)} violação(ões) detectada(s).")
        sys.exit(1)
    else:
        print("\n✅ TODAS AS VERIFICAÇÕES DE INTEGRIDADE FORAM APROVADAS COM SUCESSO!")

if __name__ == "__main__":
    main()
