"""Testes do RadixAttentionCache (libs/sorcerer-core).

Rodam com unittest e sem dependencias externas:
    PYTHONPATH=libs/sorcerer-core/src python -m unittest discover -s libs/sorcerer-core/tests
"""

import unittest

from sorcerer_core.radix_cache import RadixAttentionCache


class RadixCacheTest(unittest.TestCase):
    def setUp(self) -> None:
        self.cache = RadixAttentionCache()

    def test_insert_vazio_devolve_root(self):
        node = self.cache.insert([])
        self.assertIs(node, self.cache.root)
        self.assertEqual(self.cache.total_tokens_cached, 0)

    def test_match_exato_devolve_tudo(self):
        tokens = ["system", "voce", "e", "um", "agente"]
        self.cache.insert(tokens)
        node, matched, remaining = self.cache.match_prefix(tokens)
        self.assertEqual(matched, len(tokens))
        self.assertEqual(remaining, ())
        self.assertNotEqual(node.node_id, "root")

    def test_prefixo_compartilhado_conta_tokens_reaproveitados(self):
        cache = self.cache
        cache.insert(["Voce", "e", "um", "PhD", "em", "IA", "e", "Software"])
        node, matched, remaining = cache.match_prefix(
            ["Voce", "e", "um", "PhD", "em", "IA", "analise", "isto"]
        )
        self.assertEqual(matched, 6)
        self.assertEqual(remaining, ("analise", "isto"))
        self.assertNotEqual(node.node_id, "root")

    def test_split_divide_no_e_cria_duas_folhas(self):
        cache = self.cache
        cache.insert(["a", "b", "c"])
        cache.insert(["a", "b", "d"])
        raiz_a = cache.root.children["a"]
        self.assertEqual(raiz_a.prefix_tokens, ("a", "b"))
        self.assertEqual(set(raiz_a.children), {"c", "d"})
        self.assertEqual(raiz_a.children["c"].prefix_tokens, ("c",))
        self.assertEqual(raiz_a.children["d"].prefix_tokens, ("d",))

    def test_match_apos_split_encontra_os_tres_tokens(self):
        cache = self.cache
        cache.insert(["a", "b", "c"])
        cache.insert(["a", "b", "d"])
        _, matched, remaining = cache.match_prefix(["a", "b", "c"])
        self.assertEqual(matched, 3)
        self.assertEqual(remaining, ())

    def test_prefixo_inexistente_nao_conta_hit(self):
        self.cache.insert(["a", "b"])
        _, matched, remaining = self.cache.match_prefix(["x", "y"])
        self.assertEqual(matched, 0)
        self.assertEqual(remaining, ("x", "y"))
        self.assertEqual(self.cache.total_hits, 0)

    def test_reinsercao_nao_duplica_tokens(self):
        self.cache.insert(["a", "b", "c"])
        self.cache.insert(["a", "b", "c"])
        self.assertEqual(self.cache.total_tokens_cached, 3)

    def test_telemetria_calcula_taxa_de_acerto(self):
        cache = self.cache
        cache.insert(["a", "b", "c", "d"])
        cache.match_prefix(["a", "b", "c", "d"])
        cache.match_prefix(["z", "z"])
        telemetry = cache.get_telemetry()
        self.assertEqual(telemetry["total_lookups"], 2)
        self.assertEqual(telemetry["total_hits"], 1)
        self.assertEqual(telemetry["hit_rate_pct"], 50.0)
        self.assertEqual(telemetry["total_tokens_saved"], 4)
        self.assertTrue(telemetry["estimated_inference_acceleration"].endswith("%"))

    def test_telemetria_sem_consulta_nao_divide_por_zero(self):
        telemetry = self.cache.get_telemetry()
        self.assertEqual(telemetry["hit_rate_pct"], 0.0)
        self.assertEqual(telemetry["estimated_inference_acceleration"], "+0%")

    def test_hit_count_do_no_aumenta(self):
        self.cache.insert(["a", "b"])
        node, _, _ = self.cache.match_prefix(["a", "b"])
        self.assertGreaterEqual(node.hit_count, 1)


if __name__ == "__main__":
    unittest.main()
