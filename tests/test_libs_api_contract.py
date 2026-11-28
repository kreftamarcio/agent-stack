"""Contrato de API das 7 bibliotecas Python do agent-stack.

Roda sem instalar nada: em vez de importar as libs (que puxam httpx,
selectolax, playwright, crawl4ai), os testes leem o codigo e verificam:

1. todo modulo em src/ e Python sintaticamente valido (ast.parse);
2. nomes de __all__ existem de verdade no pacote (import ou definicao);
3. toda importacao relativa aponta para um modulo existente;
4. todo pyproject.toml tem secao [project] com name;
5. mask_key do auth-sentinel tem o comportamento esperado, extraido do
   proprio arquivo e executado isolado (sem carregar httpx/dotenv).

Assim a suite roda em segundos em qualquer runner e continua medindo o codigo
real versionado.
"""

from __future__ import annotations

import ast
import tomllib
import unittest
from pathlib import Path

LIBS_DIR = Path(__file__).resolve().parents[1] / "libs"

ESPERADAS = {
    "ai-repo-scraper": "ai_repo_scraper",
    "auth-sentinel": "auth_sentinel",
    "extreme-stealth-crawl": "extreme_stealth_crawl",
    "gemini-tank-core": "gemini_tank_core",
    "sorcerer-core": "sorcerer_core",
    "sovereign-voice": "sovereign_voice",
    "tri-engine-router": "tri_engine_router",
}


def _parse(path: Path) -> ast.Module:
    return ast.parse(path.read_text(encoding="utf-8"), filename=str(path))


def _init_path(lib: str, pkg: str) -> Path:
    return LIBS_DIR / lib / "src" / pkg / "__init__.py"


def _exported_names(tree: ast.Module) -> set[str]:
    """Le __all__ de forma estatica (lista de strings)."""
    for node in tree.body:
        if isinstance(node, ast.Assign):
            for target in node.targets:
                if isinstance(target, ast.Name) and target.id == "__all__":
                    return {
                        elt.value
                        for elt in getattr(node.value, "elts", [])
                        if isinstance(elt, ast.Constant) and isinstance(elt.value, str)
                    }
    return set()


def _bound_names(tree: ast.Module) -> set[str]:
    """Nomes que o modulo realmente liga: imports e definicoes."""
    names: set[str] = set()
    for node in ast.walk(tree):
        if isinstance(node, ast.ImportFrom):
            for alias in node.names:
                names.add(alias.asname or alias.name)
        elif isinstance(node, ast.Import):
            for alias in node.names:
                names.add(alias.asname or alias.name.split(".")[0])
        elif isinstance(node, (ast.FunctionDef, ast.AsyncFunctionDef, ast.ClassDef)):
            names.add(node.name)
        elif isinstance(node, ast.Assign):
            for target in node.targets:
                if isinstance(target, ast.Name):
                    names.add(target.id)
    return names


def _extract_function(path: Path, name: str):
    """Compila e executa apenas uma funcao do arquivo, sem importar o modulo."""
    tree = _parse(path)
    for node in tree.body:
        if isinstance(node, ast.FunctionDef) and node.name == name:
            module = ast.Module(body=[node], type_ignores=[])
            namespace: dict[str, object] = {}
            exec(compile(module, str(path), "exec"), namespace)
            return namespace[name]
    raise AssertionError(f"{name} nao encontrado em {path}")


class SincroniaDeLibsTest(unittest.TestCase):
    def test_as_sete_libs_declaradas_existem(self):
        no_disco = {p.name for p in LIBS_DIR.iterdir() if p.is_dir()}
        self.assertTrue(
            set(ESPERADAS).issubset(no_disco),
            f"faltando: {sorted(set(ESPERADAS) - no_disco)}",
        )

    def test_toda_lib_tem_pyproject_com_project_e_name(self):
        for lib in ESPERADAS:
            with self.subTest(lib=lib):
                pyproject = LIBS_DIR / lib / "pyproject.toml"
                self.assertTrue(pyproject.is_file(), f"{lib} sem pyproject.toml")
                data = tomllib.loads(pyproject.read_text(encoding="utf-8"))
                self.assertIn("project", data, f"{lib} sem [project]")
                self.assertTrue(data["project"].get("name"), f"{lib} sem name")

    def test_toda_lib_tem_readme(self):
        for lib in ESPERADAS:
            with self.subTest(lib=lib):
                self.assertTrue((LIBS_DIR / lib / "README.md").is_file(), f"{lib} sem README.md")


class ModulosValidosTest(unittest.TestCase):
    def test_todo_modulo_parseia(self):
        for lib, pkg in ESPERADAS.items():
            src = LIBS_DIR / lib / "src" / pkg
            with self.subTest(lib=lib):
                self.assertTrue(src.is_dir(), f"{lib} sem src/{pkg}")
                modulos = sorted(src.glob("*.py"))
                self.assertTrue(modulos, f"{lib} sem modulos")
                for modulo in modulos:
                    with self.subTest(modulo=modulo.name):
                        _parse(modulo)

    def test_toda_importacao_relativa_aponta_para_modulo_existente(self):
        for lib, pkg in ESPERADAS.items():
            src = LIBS_DIR / lib / "src" / pkg
            disponiveis = {p.stem for p in src.glob("*.py")}
            for modulo in src.glob("*.py"):
                tree = _parse(modulo)
                for node in ast.walk(tree):
                    if not isinstance(node, ast.ImportFrom) or node.level != 1:
                        continue
                    base = node.module
                    if not base:
                        continue
                    with self.subTest(lib=lib, modulo=modulo.name, alvo=base):
                        self.assertIn(base, disponiveis, f"{modulo.name} importa .{base} inexistente")


class ApiDeclaradaTest(unittest.TestCase):
    def test_all_so_aponta_para_nomes_reais(self):
        checados = 0
        for lib, pkg in ESPERADAS.items():
            init = _init_path(lib, pkg)
            tree = _parse(init)
            exportados = _exported_names(tree)
            if not exportados:
                continue
            checados += 1
            ligados = _bound_names(tree)
            with self.subTest(lib=lib):
                self.assertEqual(
                    exportados - ligados,
                    set(),
                    f"{lib} exporta nome que nao existe: {sorted(exportados - ligados)}",
                )
        self.assertGreaterEqual(checados, 3, "esperado __all__ em pelo menos 3 libs")

    def test_export_name_case_pep8(self):
        for lib, pkg in ESPERADAS.items():
            exportados = _exported_names(_parse(_init_path(lib, pkg)))
            for nome in exportados:
                with self.subTest(lib=lib, nome=nome):
                    self.assertRegex(nome, r"^[A-Za-z_][A-Za-z0-9_]*$")


class MaskKeyTest(unittest.TestCase):
    """Testa a funcao real do auth-sentinel sem carregar httpx/dotenv."""

    def setUp(self) -> None:
        self.mask = _extract_function(
            LIBS_DIR / "auth-sentinel" / "src" / "auth_sentinel" / "auditor.py", "mask_key"
        )

    def test_chave_ausente(self):
        self.assertEqual(self.mask(None), "NAO CONFIGURADO")

    def test_string_vazia(self):
        self.assertEqual(self.mask(""), "NAO CONFIGURADO")

    def test_chave_curta_mostra_so_as_pontas(self):
        self.assertEqual(self.mask("abcdefghij"), "ab***ij")

    def test_chave_longa_mostra_so_prefixo_e_sufixo(self):
        resultado = self.mask("sk-abcdefghijklmnopqrstuvwxyz")
        self.assertEqual(resultado, "sk-a...wxyz")

    def test_nunca_devolve_a_chave_inteira(self):
        segredo = "tvly-dev-1234567890abcdefghij"
        self.assertNotIn(segredo, self.mask(segredo))


if __name__ == "__main__":
    unittest.main()
