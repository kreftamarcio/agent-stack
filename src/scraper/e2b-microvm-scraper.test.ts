import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { E2BMicroVMScraper, MicroVMScrapeRequestSchema } from "./e2b-microvm-scraper.js";

describe("🛡️ E2BMicroVMScraper — Contratos e Execução", () => {
  it("deve rejeitar URLs inválidas pelo schema Zod", () => {
    assert.throws(() => {
      MicroVMScrapeRequestSchema.parse({
        targetUrl: "not-a-valid-url",
      });
    });
  });

  it("deve executar raspagem em modo mock determinístico com sucesso", async () => {
    const scraper = new E2BMicroVMScraper({ mockMode: true });
    const result = await scraper.scrape({
      targetUrl: "https://example.com",
      mockMode: true,
      extractRules: { header: "h1" },
    });

    assert.equal(result.status, "SUCCESS");
    assert.equal(result.httpStatusCode, 200);
    assert.equal(result.antiBotBypassed, true);
    assert.equal(result.sandboxId, "mock-microvm-firecracker-001");
    assert.match(result.sha256Digest, /^[a-f0-9]{64}$/);
  });

  it("deve rejeitar execução real quando apiKey não é fornecida e mockMode é false", async () => {
    const scraper = new E2BMicroVMScraper({ apiKey: "", mockMode: false });
    await assert.rejects(
      async () => {
        await scraper.scrape({
          targetUrl: "https://example.com",
          mockMode: false,
        });
      },
      /E2B_API_KEY não configurada/
    );
  });

  it("deve executar raspagem em MicroVM Firecracker real quando configurado", async (t) => {
    if (!process.env.E2B_API_KEY || process.env.RUN_ONLINE_E2B_TEST !== "true") {
      t.skip("Ignorado: E2B_API_KEY ausente ou RUN_ONLINE_E2B_TEST != true");
      return;
    }

    const scraper = new E2BMicroVMScraper({ mockMode: false });
    const result = await scraper.scrape({
      targetUrl: "https://example.com",
      timeoutMs: 25000,
    });

    assert.equal(result.status, "SUCCESS");
    assert.equal(result.httpStatusCode, 200);
    assert.ok(result.sandboxId);
    assert.match(result.sha256Digest, /^[a-f0-9]{64}$/);
  });
});
