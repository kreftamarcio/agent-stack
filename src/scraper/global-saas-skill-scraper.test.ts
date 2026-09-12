import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  GlobalSaaSSkillScraper,
  GLOBAL_SAAS_PLATFORMS,
  SaaSSkillGenerator,
  AsyncWorkerPool,
} from "./global-saas-skill-scraper.js";
import { SaaSPlatformDefinitionSchema } from "./types.js";

describe("🌍 Global SaaS Skill Scraper & Generator — High Performance Suite", () => {
  it("deve validar todas as 38 plataformas SaaS contra o schema estrito", () => {
    assert.ok(GLOBAL_SAAS_PLATFORMS.length >= 35, "Catálogo deve conter pelo menos 35 plataformas globais");

    for (const p of GLOBAL_SAAS_PLATFORMS) {
      const parsed = SaaSPlatformDefinitionSchema.safeParse(p);
      assert.ok(parsed.success, `Falha na validação do SaaS ${p.id}: ${JSON.stringify(parsed.error)}`);
      assert.ok(p.apiDocsUrl.startsWith("http"), `${p.id} deve conter URL de documentação válida`);
      assert.ok(p.authTypes.length > 0, `${p.id} deve especificar pelo menos um tipo de auth`);
      assert.ok(p.keyFeatures.length >= 3, `${p.id} deve listar features operacionais`);
    }
  });

  it("deve limitar a concorrência no AsyncWorkerPool sem vazamentos", async () => {
    const pool = new AsyncWorkerPool(3);
    let active = 0;
    let maxActive = 0;

    const tasks = Array.from({ length: 10 }).map((_, i) =>
      pool.run(async () => {
        active++;
        maxActive = Math.max(maxActive, active);
        await new Promise((r) => setTimeout(r, 20));
        active--;
        return i;
      })
    );

    const results = await Promise.all(tasks);
    assert.equal(results.length, 10);
    assert.ok(maxActive <= 3, `Concorrência máxima atingida (${maxActive}) não pode exceder o limite de 3`);
  });

  it("deve gerar documento SKILL.md canônico com frontmatter e validação criptográfica de webhooks", () => {
    const generator = new SaaSSkillGenerator();
    const stripe = GLOBAL_SAAS_PLATFORMS.find((p) => p.id === "stripe")!;
    assert.ok(stripe, "Plataforma Stripe deve existir no catálogo");

    const content = generator.generate(stripe, "Live Stripe API v2024 docs");
    assert.ok(content.startsWith("---\nname: stripe-integration"));
    assert.ok(content.includes("verifyStripeWebhook"));
    assert.ok(content.includes("timingSafeEqual"));
    assert.ok(content.includes("createHmac"));
    assert.ok(content.includes("Idempotency-Key"));
    assert.ok(content.includes("## 6. Resiliência: Circuit Breaker"));
    assert.ok(content.includes("Live Stripe API v2024 docs"));
  });

  it("deve raspar e aprovar uma plataforma com score máximo (structurally_verified)", async () => {
    const scraper = new GlobalSaaSSkillScraper({ concurrency: 2 });
    const hubspot = GLOBAL_SAAS_PLATFORMS.find((p) => p.id === "hubspot")!;
    assert.ok(hubspot, "Plataforma HubSpot deve existir");

    const candidate = await scraper.scrapePlatform(hubspot);
    assert.equal(candidate.id, "hubspot-integration");
    assert.equal(candidate.domain, "integration");
    assert.equal(candidate.license, "MIT");
    assert.ok(candidate.wordCount > 300, `Contagem de palavras (${candidate.wordCount}) deve ser substancial`);
    assert.ok(candidate.codeBlocksCount >= 3, "Deve conter pelo menos 3 blocos de código executáveis");
    assert.ok(candidate.score >= 6, `Score (${candidate.score}) deve atingir conformidade estrita (>=6)`);
    assert.equal(candidate.status, "structurally_verified");
    assert.equal(candidate.passedAudit, true);
  });

  it("deve colher em lote múltiplas plataformas gerando relatório válido", async () => {
    const scraper = new GlobalSaaSSkillScraper({ concurrency: 4 });
    const sampleBatch = GLOBAL_SAAS_PLATFORMS.slice(0, 5);

    const report = await scraper.scrapeAll(sampleBatch);
    assert.equal(report.totalDiscovered, 5);
    assert.equal(report.totalValidCandidates, 5);
    assert.equal(report.totalRejected, 0);
    assert.equal(report.candidates.length, 5);
    assert.equal(report.errors.length, 0);
  });
});
