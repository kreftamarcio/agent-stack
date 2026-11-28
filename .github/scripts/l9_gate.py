#!/usr/bin/env python3
"""Portao L9 para CI: crivos 1, 3 e 4 sem dependencias externas.

Crivo 1: ast.parse em todo .py versionado.
Crivo 3: funcao, metodo ou classe cujo corpo e apenas `pass` ou `...`
         (metodos abstratos e overloads ficam de fora).
Crivo 4: segredos com cara de reais nos arquivos versionados.

Roda sobre `git ls-files`, entao respeita o que esta realmente commitado.
O crivo 2 (ruff) e o crivo 5 (pytest) rodam em passos proprios do workflow.

Uso: python3 .github/scripts/l9_gate.py
"""

from __future__ import annotations

import ast
import os
import re
import subprocess
import sys

SECRET_PATTERNS = [
    ("google_api", re.compile(r"AIza[0-9A-Za-z_\-]{35}")),
    ("openai_or_generic", re.compile(r"(?:^|[^A-Za-z0-9])sk-[A-Za-z0-9]{20,}")),
    ("github_pat", re.compile(r"ghp_[A-Za-z0-9]{36}")),
    ("github_fine_grained", re.compile(r"github_pat_[A-Za-z0-9_]{40,}")),
    ("tavily", re.compile(r"tvly-[A-Za-z0-9_\-]{20,}")),
    ("groq", re.compile(r"gsk_[A-Za-z0-9_\-]{20,}")),
    ("aws_access", re.compile(r"AKIA[0-9A-Z]{16}")),
    ("private_key", re.compile(r"BEGIN (?:RSA |EC |OPENSSH |DSA |PGP )?PRIVATE KEY")),
    ("supabase_service", re.compile(r"service_role[^\n]{0,40}eyJ[A-Za-z0-9_\-]{20,}")),
]

# Arquivos que guardam os padroes de proposito nao podem se auto-denunciar.
SECRET_SCANNER_FILES = {
    "vault_guard.py",
    "l9_gate.py",
    "auditoria_portfolio_repos.py",
}
SCANNER_MARKERS = ("SECRET_PATTERNS", "FORBIDDEN_PATTERNS")

# Metodos legitimos sem corpo.
NO_BODY_OK = {"abstractmethod", "overload", "abstractproperty", "abstractclassmethod"}

TEXT_SUFFIXES = {
    ".py", ".ts", ".tsx", ".js", ".jsx", ".md", ".json", ".yml", ".yaml", ".toml",
    ".sh", ".sql", ".html", ".css", ".c", ".h", ".cpp", ".hpp", ".txt", ".cfg", ".ini",
}
MAX_BYTES = 2_000_000


def tracked_files() -> list[str]:
    out = subprocess.run(
        ["git", "ls-files"], capture_output=True, text=True, check=True
    ).stdout
    return [line for line in out.splitlines() if line.strip()]


def read(path: str) -> str:
    with open(path, encoding="utf-8", errors="replace") as handle:
        return handle.read()


def crivo1_python_syntax(files: list[str]) -> list[str]:
    problems: list[str] = []
    pys = [f for f in files if f.endswith(".py")]
    for path in pys:
        try:
            ast.parse(read(path), filename=path)
        except SyntaxError as exc:
            problems.append(f"{path}:{exc.lineno or 0}: {exc.msg}")
    print(f"crivo 1 (AST): {len(pys)} arquivos Python parseados")
    return problems


def crivo3_placeholders(files: list[str]) -> list[str]:
    problems: list[str] = []
    for path in (f for f in files if f.endswith(".py")):
        try:
            tree = ast.parse(read(path), filename=path)
        except SyntaxError:
            continue
        for node in ast.walk(tree):
            if not isinstance(node, (ast.FunctionDef, ast.AsyncFunctionDef, ast.ClassDef)):
                continue
            decorators = set()
            for dec in node.decorator_list:
                name = getattr(dec, "id", None) or getattr(getattr(dec, "func", None), "id", None)
                if name:
                    decorators.add(name)
            if decorators & NO_BODY_OK:
                continue
            body = list(node.body)
            if (
                body
                and isinstance(body[0], ast.Expr)
                and isinstance(body[0].value, ast.Constant)
                and isinstance(body[0].value.value, str)
            ):
                body = body[1:]
            if len(body) != 1:
                continue
            only = body[0]
            is_stub = isinstance(only, ast.Pass) or (
                isinstance(only, ast.Expr)
                and isinstance(only.value, ast.Constant)
                and only.value.value is Ellipsis
            )
            if is_stub:
                problems.append(
                    f"{path}:{node.lineno}: {type(node).__name__} '{node.name}' sem corpo"
                )
    print(f"crivo 3 (stubs): {len(problems)} achados")
    return problems


def crivo4_secrets(files: list[str]) -> list[str]:
    problems: list[str] = []
    scanned = 0
    suffixes = {suffix.lstrip(".") for suffix in TEXT_SUFFIXES}
    for path in files:
        if path.rsplit(".", 1)[-1].lower() not in suffixes:
            continue
        if path.rsplit("/", 1)[-1] in SECRET_SCANNER_FILES:
            continue
        try:
            if os.path.getsize(path) > MAX_BYTES:
                continue
        except OSError:
            continue
        content = read(path)
        # Um arquivo que documenta os padroes nao se auto-denuncia.
        if any(marker in content for marker in SCANNER_MARKERS):
            continue
        scanned += 1
        for lineno, line in enumerate(content.splitlines(), start=1):
            for name, pattern in SECRET_PATTERNS:
                if pattern.search(line):
                    problems.append(f"{path}:{lineno}: segredo com cara de {name}")
                    break
    print(f"crivo 4 (segredos): {scanned} arquivos varridos")
    return problems


def main() -> int:
    files = tracked_files()
    if not files:
        print("nada versionado: rode dentro do repositorio")
        return 2

    hard = crivo1_python_syntax(files)
    hard += crivo4_secrets(files)
    soft = crivo3_placeholders(files)

    if soft:
        print("\ncrivo 3 (stubs a implementar):")
        for item in soft:
            print(f"  - {item}")

    if hard:
        print("\nREPROVADO nos crivos bloqueantes:")
        for item in hard:
            print(f"  - {item}")
        return 1

    print("\nAPROVADO nos crivos 1 e 4. Veredito do repositorio: auditoria-passa (stubs acima sao aviso).")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
