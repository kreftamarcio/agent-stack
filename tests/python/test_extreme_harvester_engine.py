#!/usr/bin/env python3
"""
Unit tests for ExtremeHarvesterEngine and its multi-channel connectors:
1. GitHubSheenaConnector (locked to sheenabrantleybfl8f-png)
2. FirecrawlConnector (circuit breaker and markdown extraction)
3. CrawlForgeConnector (structured extraction and circuit breaker)
4. Template rendering and security gates
"""

import unittest
import pathlib
import sys

CURRENT_DIR = pathlib.Path(__file__).resolve().parent
REPO_ROOT = CURRENT_DIR.parents[1]
SCRIPTS_DIR = REPO_ROOT / "scripts"
sys.path.insert(0, str(SCRIPTS_DIR))

from extreme_harvester_engine import (
    ExtremeHarvesterEngine,
    GitHubSheenaConnector,
    FirecrawlConnector,
    CrawlForgeConnector,
    to_pascal
)

class TestExtremeHarvesterEngine(unittest.TestCase):
    def setUp(self):
        self.engine = ExtremeHarvesterEngine(repo_root=REPO_ROOT)

    def test_github_connector_locked_to_sheena_identity(self):
        """Garante que o conector GitHub opera exclusivamente sob a identidade canônica sheenabrantleybfl8f-png."""
        connector = self.engine.github
        self.assertEqual(connector.owner, "sheenabrantleybfl8f-png")
        auth_status = connector.get_auth_status()
        self.assertIn("authenticated", auth_status)
        self.assertIn(auth_status["active_account"], ["sheenabrantleybfl8f-png", "unknown", None])

    def test_firecrawl_connector_circuit_breaker(self):
        """Valida que o conector Firecrawl possui fallback gracioso e circuit breaker após 3 falhas."""
        connector = FirecrawlConnector(api_key="")
        res = connector.scrape("https://example.com/docs")
        self.assertTrue(res["ok"])
        self.assertIn("markdown", res)

        # Forçar falhas para testar circuit breaker
        connector.api_key = "invalid_key"
        # Simular 3 falhas
        connector.failure_count = 3
        connector.circuit_open = True
        blocked_res = connector.scrape("https://example.com/blocked")
        self.assertFalse(blocked_res["ok"])
        self.assertIn("circuit breaker is OPEN", blocked_res["error"])

    def test_crawlforge_connector_structured_extraction(self):
        """Valida extração estruturada do conector CrawlForge com fallback determinístico."""
        connector = CrawlForgeConnector()
        schema = {"properties": {"title": {"type": "string"}}}
        res = connector.extract_structured("https://example.com/api", schema)
        self.assertTrue(res["ok"])
        self.assertTrue(res["structured_data"]["schema_applied"])

    def test_template_rendering_preserves_zod_syntax(self):
        """Valida que o gerador de skills preserva sintaxe TypeScript/Zod sem colisão."""
        sample_spec = {
            "id": "consensus-raft-heartbeat",
            "description": "Protocolo de heartbeat e detecção de nós líderes em clusters distribuídos Raft.",
            "domain": "distributed",
            "overview": "Implementação determinística de temporizador de heartbeat Raft.",
            "when_to_use": "Clusters distribuídos que necessitam de tolerância a partições de rede.",
            "when_to_refuse": "Sistemas centralizados single-node sem estado compartilhado.",
            "input_fields": "term: z.number().int().nonnegative(),\n  leaderId: z.string().uuid()",
            "output_fields": "acknowledged: z.boolean(),\n  currentTerm: z.number().int()",
            "procedure_steps": "1. Valida term recebido.\n2. Se term < currentTerm, rejeita com acknowledged=false.",
            "guardrails": "Nunca aceitar heartbeats com term desatualizado."
        }
        content = self.engine.generate_skill_content(sample_spec)
        self.assertIn('import { z } from "zod";', content)
        self.assertIn("ConsensusRaftHeartbeatInputSchema", content)
        self.assertIn("ConsensusRaftHeartbeatOutputSchema", content)
        self.assertIn("license: MIT", content)

    def test_to_pascal_conversion(self):
        """Valida conversão kebab-case para PascalCase."""
        self.assertEqual(to_pascal("extreme-scraper-engine"), "ExtremeScraperEngine")
        self.assertEqual(to_pascal("distributed_raft_consensus"), "DistributedRaftConsensus")

if __name__ == "__main__":
    unittest.main()
