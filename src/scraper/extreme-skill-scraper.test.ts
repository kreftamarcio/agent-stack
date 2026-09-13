import { describe, it } from "node:test";
import assert from "node:assert";
import {
  classifyDomain,
  ExtremeSkillScraper,
  parseFrontmatter,
  sanitizeIdentity,
  scoreSkill,
} from "./extreme-skill-scraper.js";
import { ScrapedSkillCandidateSchema } from "./types.js";
import { CrawlForgeEngine } from "./engines/crawlforge-engine.js";
import { GitHubDiscoveryEngine } from "./engines/github-discovery-engine.js";
import { ZyteEngine } from "./engines/zyte-engine.js";

describe("🌐 Extreme Skill Scraper — Engine de Descoberta e Auditoria", () => {
  it("deve fazer o parsing de YAML frontmatter corretamente", () => {
    const md = `---
name: playwright-testing
description: Write and maintain end-to-end tests with Playwright.
license: Apache-2.0
---

# Playwright Testing
Content here...
`;
    const res = parseFrontmatter(md);
    assert.strictEqual(res.present, true);
    assert.strictEqual(res.fields.name, "playwright-testing");
    assert.strictEqual(res.fields.description, "Write and maintain end-to-end tests with Playwright.");
    assert.strictEqual(res.fields.license, "Apache-2.0");
    assert(res.body.includes("# Playwright Testing"));
  });

  it("deve lidar com markdown sem frontmatter de forma segura", () => {
    const md = `# Documento Simples\nSem frontmatter aqui.`;
    const res = parseFrontmatter(md);
    assert.strictEqual(res.present, false);
    assert.strictEqual(res.body, md);
  });

  it("deve classificar domínios semanticamente de forma determinística", () => {
    assert.strictEqual(classifyDomain("frontend-design", "Visual design guidelines"), "design");
    assert.strictEqual(classifyDomain("prompt-injection-defense", "Defense against security injection"), "security");
    assert.strictEqual(classifyDomain("playwright-testing", "End to end browser testing"), "quality");
    assert.strictEqual(classifyDomain("anti-hallucination-gate", "Strict factual grounding"), "anti-hallucination");
    assert.strictEqual(classifyDomain("clickup-sync", "API integration and webhooks"), "integration");
    assert.strictEqual(classifyDomain("postgres-tuning", "Database query optimization"), "distributed");
    assert.strictEqual(classifyDomain("karpathy-guidelines", "Agent behavioral guidelines"), "agents");
  });

  it("deve pontuar sinais estruturais e calcular status", () => {
    const goodBody = `
## Overview
Detailed procedures here with ample explanations of the workflow.

## Instructions
Run the following commands:
\`\`\`bash
npm test
\`\`\`

## Limitations
Tradeoffs and limitations apply when offline.

## When Not To Use
Do not use for trivial scripts.
`;
    const res = scoreSkill("test-skill", "Test Skill", "A comprehensive testing skill for web apps", goodBody, "MIT");
    assert(res.score >= 4);
    assert.strictEqual(res.signals.frontmatterValido, true);
    assert.strictEqual(res.signals.procedimentoExecutavel, true);
    assert.strictEqual(res.signals.limitacoesDeclaradas, true);
    assert.strictEqual(res.signals.casoDeRecusa, true);
  });

  it("deve higienizar qualquer traço de identidade privada (zero leakage)", () => {
    const legacy = "marcio-souza-de-oliveira-filho";
    const leaked = `Contribuído por ${legacy} e disponível em https://github.com/${legacy}/q1-agent-stack`;
    const clean = sanitizeIdentity(leaked);
    assert(!clean.includes(legacy));
    assert(clean.includes("kreftamarcio"));

    // Valida word-boundary: previne falsos positivos em conteúdo legítimo contendo substring
    const legitimateContent = "O termo demarcio ou marciocorp não deve ser corrompido, mas marcio sim.";
    const result = sanitizeIdentity(legitimateContent);
    assert(result.includes("demarcio"));
    assert(result.includes("marciocorp"));
    assert(result.includes("kreftamarcio sim."));
  });

  it("deve instanciar os motores auxiliares CrawlForge, GitHub e Zyte com segurança", () => {
    const cf = new CrawlForgeEngine("cf_live_mock");
    assert(cf !== null);

    const gh = new GitHubDiscoveryEngine("ghp_mock");
    assert(gh !== null);

    const zyte = new ZyteEngine("zyte_mock");
    assert(zyte.isConfigured());
  });

  it("deve avaliar e aprovar candidata com qualidade compatível", () => {
    const scraper = new ExtremeSkillScraper();
    const rawMarkdown = `---
name: playwright-testing
description: Comprehensive testing and validation with Playwright for browser automation and end-to-end testing.
license: Apache-2.0
---

# Playwright Testing

## Overview
Automate full end-to-end testing scenarios across browsers.

## How to execute
\`\`\`bash
npx playwright test
\`\`\`

## Best Practices
Always use web-first assertions and clean fixtures for isolation.

## Limitations
Requires headless browser support in CI runners.

## When Not to Use
Do not use for unit testing simple utility functions.
`;

    const candidate = scraper.evaluateSkill(
      rawMarkdown,
      "TerminalSkills/skills",
      "https://raw.githubusercontent.com/TerminalSkills/skills/main/skills/playwright-testing/SKILL.md",
    );

    assert(candidate !== null);
    assert.strictEqual(candidate.id, "playwright-testing");
    assert.strictEqual(candidate.passedAudit, true);
    assert.strictEqual(candidate.domain, "quality");
    const parsed = ScrapedSkillCandidateSchema.parse(candidate);
    assert.strictEqual(parsed.id, "playwright-testing");
  });

  it("deve rejeitar stubs ou skills sem corpo ou frontmatter", () => {
    const scraper = new ExtremeSkillScraper();
    const stub = `Simple text without frontmatter or procedures.`;
    const candidate = scraper.evaluateSkill(stub, "unknown/repo", "https://example.com", "stub");
    assert(candidate === null || candidate.passedAudit === false);
  });
});
