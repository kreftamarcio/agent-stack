import { describe, it } from "node:test";
import assert from "node:assert";
import { UltramaxSkillHarvester } from "./ultramax-skill-harvester.js";
import { TavilyEngine, TavilyConfigSchema } from "./engines/tavily-engine.js";
import { FirecrawlEngine, FirecrawlConfigSchema } from "./engines/firecrawl-engine.js";
import { ScrapedSkillCandidateSchema } from "./types.js";

describe("🚀 Ultramax Skill Harvester — AI Systems & SWE SOTA", () => {
  it("deve validar schemas de configuração para Tavily e Firecrawl", () => {
    const tavilyConf = TavilyConfigSchema.parse({
      apiKey: "tvly-test-key-12345",
      timeoutMs: 10000,
    });
    assert.strictEqual(tavilyConf.apiKey, "tvly-test-key-12345");
    assert.strictEqual(tavilyConf.timeoutMs, 10000);

    const firecrawlConf = FirecrawlConfigSchema.parse({
      apiKey: "fc-test-key-12345",
      timeoutMs: 20000,
    });
    assert.strictEqual(firecrawlConf.apiKey, "fc-test-key-12345");
    assert.strictEqual(firecrawlConf.timeoutMs, 20000);
  });

  it("deve instanciar motores Tavily e Firecrawl de forma segura e resiliente", () => {
    const tavily = new TavilyEngine("tvly-mock-key");
    assert.strictEqual(tavily.isConfigured(), false);

    const firecrawl = new FirecrawlEngine("fc-mock-key");
    assert.strictEqual(firecrawl.isConfigured(), false);
  });

  it("deve gerar todas as skills canônicas SOTA válidas contra ScrapedSkillCandidateSchema", () => {
    const harvester = new UltramaxSkillHarvester();
    const canonicals = harvester.generateCanonicalSotaSkills();

    assert(canonicals.length >= 7, "Deve possuir no mínimo 7 skills canônicas SOTA");

    const expectedIds = [
      "sota-swe-autonomous-loop",
      "sota-rag-hybrid-reranking",
      "sota-llm-eval-harness",
      "sota-unsloth-lora-training",
      "sota-vllm-serving-inference",
      "sota-ast-tree-sitter-refactor",
      "sota-nemo-guardrails-security",
    ];

    for (const expectedId of expectedIds) {
      const match = canonicals.find((c) => c.id === expectedId);
      assert(match !== undefined, `Skill canônica ${expectedId} deve estar presente`);
      assert.strictEqual(match.passedAudit, true);
      assert(match.score >= 4, `Score de ${expectedId} deve ser >= 4`);
      // Validação estrita via Zod
      ScrapedSkillCandidateSchema.parse(match);
    }
  });

  it("deve avaliar e normalizar skills de AI com descrições e nomes dentro dos limites do Zod", () => {
    const harvester = new UltramaxSkillHarvester();
    const rawMarkdown = `---
name: vllm-high-throughput-inference
description: Highly optimized inference and serving engine for LLMs with PagedAttention and continuous batching.
license: Apache-2.0
---

# vLLM High Throughput Inference

## Overview
vLLM provides state of the art serving performance for open weight LLMs.

## Execution
\`\`\`bash
python -m vllm.entrypoints.openai.api_server --model meta-llama/Llama-3.1-8B-Instruct
\`\`\`

## Caveats and Limitations
Requires compatible NVIDIA GPU with CUDA compute capability >= 7.0.

## When Not to Use
Do not use for CPU-only edge devices.
`;

    const candidate = harvester.evaluateAndNormalizeSkill(
      rawMarkdown,
      "vllm-project/vllm",
      "https://raw.githubusercontent.com/vllm-project/vllm/main/skills/vllm/SKILL.md",
    );

    assert(candidate !== null);
    assert.strictEqual(candidate.id, "vllm-high-throughput-inference");
    assert.strictEqual(candidate.passedAudit, true);
    assert.strictEqual(candidate.domain, "mlops");
    assert(candidate.name.length <= 120);
    assert(candidate.description.length <= 300);

    const parsed = ScrapedSkillCandidateSchema.parse(candidate);
    assert.strictEqual(parsed.id, "vllm-high-throughput-inference");
  });
});
