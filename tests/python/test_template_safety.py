#!/usr/bin/env python3
"""
Unit test proving reproduction of NameError: name 'z' is not defined,
and proving the fix using safe static templates / string.Template.
Zero network calls, zero writes to skill collection.
"""

import unittest
from string import Template

class TestTemplateSafety(unittest.TestCase):
    def test_reproduce_name_error_in_fstring(self):
        """
        [PROVA DE FALHA ANTES DA CORREÇÃO]
        Demonstra que avaliar uma f-string contendo TypeScript 'import { z } from "zod"'
        lança obrigatoriamente NameError: name 'z' is not defined.
        """
        with self.assertRaises(NameError) as ctx:
            # Simulando interpolação de f-string em runtime
            eval('f"""import { z } from "zod";"""')
        self.assertIn("name 'z' is not defined", str(ctx.exception))

    def test_safe_template_substitution_passes(self):
        """
        [PROVA DE APROVAÇÃO APÓS A CORREÇÃO]
        Demonstra que o mecanismo seguro com string.Template (delimitador $)
        preserva as chaves do TypeScript { z } sem colisão sintática.
        """
        raw_template = """
// Contrato Gerado com Segurança
import { z } from "zod";

export const ${SkillName}Schema = z.object({
  query: z.string(),
  threshold: z.number().default(${DefaultThreshold})
}).strict();
"""
        template = Template(raw_template)
        rendered = template.substitute(
            SkillName="DistributedConsensus",
            DefaultThreshold="0.85"
        )
        self.assertIn('import { z } from "zod";', rendered)
        self.assertIn("DistributedConsensusSchema", rendered)
        self.assertIn("0.85", rendered)

    def test_static_schema_file_has_valid_zod_import(self):
        """
        Verifica que o contrato estático TypeScript contém import limpo e válido de zod.
        """
        import pathlib
        repo_root = pathlib.Path(__file__).resolve().parents[2]
        schema_path = repo_root / "src" / "skills-registry" / "lote-aquisicao-schema.ts"
        self.assertTrue(schema_path.exists(), "lote-aquisicao-schema.ts deve existir")
        content = schema_path.read_text(encoding="utf-8")
        self.assertIn('import { z } from "zod";', content)
        self.assertIn("export const LoteAquisicao = z", content)

if __name__ == "__main__":
    unittest.main()
