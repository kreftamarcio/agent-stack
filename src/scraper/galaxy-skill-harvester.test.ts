import { describe, it } from "node:test";
import assert from "node:assert";
import { GalaxySkillHarvester, GALAXY_CURATED_TARGETS } from "./galaxy-skill-harvester.js";
import { ScrapedSkillCandidateSchema } from "./types.js";

describe("🌌 Galaxy Ultramaster Skill Harvester — SOTA Global Mining", () => {
  it("deve carregar repositórios curados galácticos com estruturas válidas", () => {
    assert(GALAXY_CURATED_TARGETS.length >= 10, "Deve possuir pelo menos 10 alvos curados galácticos");
    for (const target of GALAXY_CURATED_TARGETS) {
      assert(target.repo.includes("/"), `Repo ${target.repo} deve possuir formato owner/repo`);
      assert(Boolean(target.category), `Categoria do repo ${target.repo} deve estar definida`);
    }
  });

  it("deve instanciar GalaxySkillHarvester sem erros", () => {
    const harvester = new GalaxySkillHarvester();
    assert(harvester !== null);
  });

  it("deve avaliar e normalizar candidata galáctica com contrato Zod estrito", () => {
    const harvester = new GalaxySkillHarvester();
    const rawMarkdown = `---
name: autonomous-agent-swarm-runtime
description: Scalable multi-agent runtime orchestrating decentralized agent swarms with consensus and fail-safe recovery.
license: Apache-2.0
---

# Autonomous Agent Swarm Runtime

## Overview
Decentralized coordination for complex agentic workflows with distributed memory.

## Instructions
\`\`\`bash
npm run start:swarm -- --topology=mesh --agents=16
\`\`\`

## Limitations
Requires distributed Redis or etcd cluster for lock acquisition.

## When Not to Use
Do not use for single-turn linear pipelines.
`;

    const candidate = harvester.evaluateCandidate(
      rawMarkdown,
      "hoodini/ai-agents-skills",
      "https://raw.githubusercontent.com/hoodini/ai-agents-skills/main/skills/swarm/SKILL.md",
      "autonomous-agent-swarm-runtime",
    );

    assert(candidate !== null);
    assert.strictEqual(candidate.id, "autonomous-agent-swarm-runtime");
    assert.strictEqual(candidate.passedAudit, true);
    assert.strictEqual(candidate.domain, "agents");
    assert(candidate.score >= 4);

    const parsed = ScrapedSkillCandidateSchema.parse(candidate);
    assert.strictEqual(parsed.id, "autonomous-agent-swarm-runtime");
  });

  it("deve rejeitar ids inválidos ou curtos", () => {
    const harvester = new GalaxySkillHarvester();
    const candidate = harvester.evaluateCandidate("stub", "repo/test", "https://example.com", "ab");
    assert.strictEqual(candidate, null);
  });
});
