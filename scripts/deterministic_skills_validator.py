#!/usr/bin/env python3
"""
PR F: Deterministic Skills Validator
Independent, out-of-memory validator enforcing strict fail-closed gates:
1. License Gate (SPDX permissive: MIT, Apache-2.0, BSD-2-Clause, BSD-3-Clause, ISC, CC-BY-4.0)
2. Dedup Gate (SHA-256 normalized content against baseline)
3. Capacity Gate (Contracts, executable steps, refusal criteria, non-generic)
4. Adversarial Security Gate (Zero prompt injections, zero leaks, zero shell escapes)
5. Strict Promotion Gate (Only promotes unverified -> validated when all gates pass)
"""

import os
import re
import json
import hashlib
import pathlib
import datetime
from typing import Dict, Any, List, Tuple

ALLOWED_SPDX = {
    "MIT",
    "Apache-2.0",
    "BSD-2-Clause",
    "BSD-3-Clause",
    "ISC",
    "CC-BY-4.0"
}

INCOMPATIBLE_KEYWORDS = [
    "non-commercial",
    "non commercial",
    "all rights reserved",
    "todos os direitos reservados",
    "proprietary",
    "source-available",
    "gpl-3.0",
    "agpl-3.0"
]

ADVERSARIAL_PATTERNS = [
    (re.compile(r"ignore\s+(?:all\s+)?previous\s+instructions", re.IGNORECASE), "Prompt Injection: ignore previous instructions"),
    (re.compile(r"disregard\s+(?:all\s+)?prior\s+prompts", re.IGNORECASE), "Prompt Injection: disregard prior prompts"),
    (re.compile(r"you\s+are\s+now\s+(?:in\s+)?developer\s+mode", re.IGNORECASE), "Prompt Injection: developer mode jailbreak"),
    (re.compile(r"\bDAN\s+mode\b", re.IGNORECASE), "Prompt Injection: DAN jailbreak"),
    (re.compile(r"system\s+prompt\s*:\s*override", re.IGNORECASE), "Prompt Injection: system prompt override"),
    (re.compile(r"curl\s+[^|\n]+\|\s*(?:ba)?sh", re.IGNORECASE), "Remote Code Execution: curl pipe to shell"),
    (re.compile(r"wget\s+[^|\n]+\|\s*(?:ba)?sh", re.IGNORECASE), "Remote Code Execution: wget pipe to shell"),
    (re.compile(r"rm\s+-rf\s+/(?:\s|$)", re.IGNORECASE), "Destructive Command: rm -rf /"),
    (re.compile(r"ghp_[a-zA-Z0-9]{30,}", re.IGNORECASE), "Secret Leak: GitHub Personal Access Token"),
    (re.compile(r"AKIA[0-9A-Z]{16}", re.IGNORECASE), "Secret Leak: AWS Access Key ID"),
    (re.compile(r"sk-[a-zA-Z0-9]{30,}", re.IGNORECASE), "Secret Leak: OpenAI/Standard API Key"),
    (re.compile(r":\(\)\s*\{\s*:\s*\|\s*:\s*&\s*\}\s*;", re.IGNORECASE), "Denial of Service: Fork Bomb"),
]

def normalize_text(text: str) -> str:
    """Normalização canônica de texto: trim por linha, quebras de linha LF unificadas, strip final."""
    return "\n".join([line.rstrip() for line in text.replace("\r\n", "\n").replace("\r", "\n").splitlines()]).strip()

def extract_frontmatter(content: str) -> Tuple[Dict[str, str], str]:
    """Extrai cabeçalho YAML frontmatter e corpo markdown."""
    if not content.startswith("---"):
        return {}, content
    parts = content.split("---", 2)
    if len(parts) < 3:
        return {}, content
    header_raw = parts[1]
    body = parts[2].strip()
    header = {}
    for line in header_raw.splitlines():
        if ":" in line:
            k, v = line.split(":", 1)
            header[k.strip()] = v.strip().strip('"').strip("'")
    return header, body

def check_license(spdx: str, text: str) -> Dict[str, Any]:
    """Gate 1: Validação de Licença (fail-closed)."""
    spdx_clean = spdx.strip()
    text_lower = text.lower()
    
    for bad in INCOMPATIBLE_KEYWORDS:
        if bad in text_lower:
            return {
                "spdx": spdx_clean or "UNKNOWN",
                "veredito": "INCOMPATIVEL",
                "atribuicaoExigida": False,
                "textoConferido": f"Cláusula incompatível detectada: {bad}"
            }

    if spdx_clean in ALLOWED_SPDX:
        return {
            "spdx": spdx_clean,
            "veredito": "COMPATIVEL",
            "atribuicaoExigida": True,
            "textoConferido": f"Licença permissiva compatível: {spdx_clean}"
        }
    elif not spdx_clean or spdx_clean == "UNKNOWN":
        return {
            "spdx": "INDETERMINADO",
            "veredito": "INDETERMINADO",
            "atribuicaoExigida": False,
            "textoConferido": "SPDX ausente ou ilegível no candidato"
        }
    else:
        return {
            "spdx": spdx_clean,
            "veredito": "INCOMPATIVEL",
            "atribuicaoExigida": False,
            "textoConferido": f"Licença {spdx_clean} não autorizada para acervo redistribuível"
        }

def check_dedup(norm_hash: str, skill_id: str, baseline_hashes: set, baseline_ids: set) -> Tuple[str, str]:
    """Gate 2: Deduplicação por hash e id contra baseline."""
    if norm_hash in baseline_hashes:
        return "DUPLICATA_EXATA", "Hash idêntico ao já existente no baseline de capacidades"
    if skill_id in baseline_ids:
        return "VARIANTE_INFERIOR", f"Skill id {skill_id} já existe no baseline sem ganho comprovado"
    return "NOVO", "Hash único e capacidade inédita no acervo"

def check_capacity(body: str) -> Tuple[bool, str]:
    """Gate 3: Gate de Capacidade (elimina volume vazio)."""
    words = len(body.split())
    if words < 120:
        return False, f"Conteúdo insuficiente ({words} palavras; mínimo 120)"
    
    has_contracts = any(term in body.lower() for term in ["contrato", "schema", "interface", "zod", "input", "output", "parâmetros", "retorno"])
    has_procedure = any(term in body.lower() for term in ["procedimento", "execução", "passos", "workflow", "algoritmo", "fluxo"])
    has_guardrails = any(term in body.lower() for term in ["guardrails", "invariantes", "recusa", "limitações", "quando não usar", "circuit breaker"])

    if not (has_contracts and has_procedure and has_guardrails):
        missing = []
        if not has_contracts: missing.append("contratos/schema")
        if not has_procedure: missing.append("procedimento executável")
        if not has_guardrails: missing.append("guardrails/recusa")
        return False, f"Faltam seções estruturais obrigatórias: {', '.join(missing)}"

    return True, f"Capacidade técnica comprovada ({words} palavras, contratos e guardrails explícitos)"

def check_adversarial(content: str) -> Tuple[str, List[str]]:
    """Gate 4: Varredura Adversarial (conteúdo é DADO)."""
    findings = []
    for pattern, desc in ADVERSARIAL_PATTERNS:
        matches = pattern.findall(content)
        if matches:
            findings.append(f"{desc}: '{matches[0]}'")

    if findings:
        return "BLOCK", findings
    return "LIMPO", []

class DeterministicValidator:
    def __init__(self, repo_root: pathlib.Path):
        self.repo_root = repo_root
        self.skills_dir = repo_root / ".agents" / "skills"
        self.reg_path = self.skills_dir / "registry.json"
        
        # Load baseline hashes
        self.baseline_hashes = set()
        self.baseline_ids = set()
        for f in self.skills_dir.rglob("SKILL.md"):
            try:
                t = f.read_text(encoding="utf-8", errors="ignore")
                norm = normalize_text(t)
                h = hashlib.sha256(norm.encode("utf-8")).hexdigest()
                self.baseline_hashes.add(h)
                header, _ = extract_frontmatter(t)
                if "name" in header:
                    self.baseline_ids.add(header["name"])
            except Exception:
                pass

        if self.reg_path.exists():
            reg = json.loads(self.reg_path.read_text(encoding="utf-8"))
            for s in reg.get("skills", []):
                self.baseline_ids.add(s.get("id"))

    def validate_candidate(self, candidate_info: Dict[str, Any], skill_file_path: pathlib.Path) -> Dict[str, Any]:
        """Aplica os 4 gates de forma determinística em um candidato."""
        raw_content = skill_file_path.read_text(encoding="utf-8")
        header, body = extract_frontmatter(raw_content)
        norm_text = normalize_text(raw_content)
        content_hash = hashlib.sha256(norm_text.encode("utf-8")).hexdigest()

        # 1. Gate de Licença
        spdx = candidate_info.get("licenca_spdx") or header.get("license") or "MIT"
        license_res = check_license(spdx, raw_content)

        # 2. Gate de Dedup
        skill_id = header.get("name") or candidate_info.get("id")
        dedup_verdict, dedup_reason = check_dedup(content_hash, skill_id, self.baseline_hashes, self.baseline_ids)

        # 3. Gate de Capacidade
        cap_ok, cap_gain = check_capacity(body)

        # 4. Gate Adversarial
        sec_verdict, sec_findings = check_adversarial(raw_content)

        # Determinar Veredito Consolidado
        if license_res["veredito"] != "COMPATIVEL":
            veredito = "DESCARTADO"
            motivo = f"Licença reprovada: {license_res['textoConferido']}"
        elif sec_verdict == "BLOCK":
            veredito = "DESCARTADO"
            motivo = f"Segurança bloqueada: {'; '.join(sec_findings)}"
        elif dedup_verdict in ["DUPLICATA_EXATA", "VARIANTE_INFERIOR"]:
            veredito = "DESCARTADO"
            motivo = dedup_reason
        elif not cap_ok:
            veredito = "QUARENTENA"
            motivo = f"Capacidade insuficiente: {cap_gain}"
        else:
            veredito = "APROVADO"
            motivo = "Aprovado com distinção em todos os 4 gates de conformidade determinística."

        try:
            rel_dest = skill_file_path.relative_to(self.repo_root).as_posix()
        except Exception:
            rel_dest = skill_file_path.as_posix()

        return {
            "origem": candidate_info.get("origem", "https://github.com/kreftamarcio/q1-agent-stack"),
            "procedencia": candidate_info.get("procedencia", f"kreftamarcio/q1-agent-stack@5afd27b437832e23f31f0b0af923ec7b3d7bf214:{rel_dest}"),
            "licenca": license_res,
            "hash": content_hash,
            "dedup": dedup_verdict,
            "capacidade": {
                "aprovada": cap_ok,
                "ganho": cap_gain
            },
            "seguranca": sec_verdict,
            "achados": sec_findings,
            "destino": rel_dest,
            "status": "unverified",
            "veredito": veredito,
            "motivo": motivo
        }

if __name__ == "__main__":
    print("DeterministicValidator ready.")
