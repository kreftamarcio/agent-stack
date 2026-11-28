"""Contrato estrutural das 7 bibliotecas Python do agent-stack.

Garante que cada lib em libs/* continue empacotavel: pyproject legivel com
nome de projeto e pacote em src/ com __init__.py. Nao importa as libs, entao
roda sem instalar dependencia pesada (playwright, crawl4ai) em qualquer runner.
"""

import tomllib
import unittest
from pathlib import Path

LIBS_DIR = Path(__file__).resolve().parents[2]
ESPERADAS = {
    "ai-repo-scraper",
    "auth-sentinel",
    "extreme-stealth-crawl",
    "gemini-tank-core",
    "sorcerer-core",
    "sovereign-voice",
    "tri-engine-router",
}


class LibContractTest(unittest.TestCase):
    def setUp(self) -> None:
        self.libs = sorted(p for p in LIBS_DIR.iterdir() if p.is_dir())

    def test_as_sete_libs_estao_presentes(self):
        self.assertEqual({p.name for p in self.libs}, ESPERADAS)

    def test_toda_lib_tem_pyproject_legivel(self):
        for lib in self.libs:
            with self.subTest(lib=lib.name):
                pyproject = lib / "pyproject.toml"
                self.assertTrue(pyproject.is_file(), f"{lib.name} sem pyproject.toml")
                data = tomllib.loads(pyproject.read_text(encoding="utf-8"))
                self.assertIn("project", data, f"{lib.name} sem [project]")
                self.assertTrue(data["project"].get("name"), f"{lib.name} sem nome de projeto")

    def test_toda_lib_tem_pacote_com_init(self):
        for lib in self.libs:
            with self.subTest(lib=lib.name):
                src = lib / "src"
                self.assertTrue(src.is_dir(), f"{lib.name} sem src/")
                pacotes = [p for p in src.iterdir() if p.is_dir()]
                self.assertTrue(pacotes, f"{lib.name} sem pacote em src/")
                for pacote in pacotes:
                    self.assertTrue(
                        (pacote / "__init__.py").is_file(),
                        f"{pacote} sem __init__.py",
                    )

    def test_sorcerer_core_tem_suite_propria(self):
        self.assertTrue(
            (LIBS_DIR / "sorcerer-core" / "tests").is_dir(),
            "sorcerer-core precisa manter a suite de testes",
        )


if __name__ == "__main__":
    unittest.main()
