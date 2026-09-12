import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { E2BEngine, E2BEngineConfigSchema } from "./e2b-engine.js";

describe("⚡ E2BEngine — Firecracker MicroVM Scraper Engine", () => {
  it("deve validar configurações padrão via schema Zod", () => {
    const config = E2BEngineConfigSchema.parse({});
    assert.equal(config.timeoutMs, 30000);
    assert.equal(config.mockMode, false);
  });

  it("deve extrair URL com sucesso em modo mock", async () => {
    const engine = new E2BEngine({ mockMode: true });
    const content = await engine.fetchUrl("https://example.com");

    assert.ok(content);
    assert.ok(content.includes("Simulated Content"));
  });

  it("deve retornar scrapeDetailed com telemetria e digest válido", async () => {
    const engine = new E2BEngine({ mockMode: true });
    const result = await engine.scrapeDetailed("https://example.com");

    assert.equal(result.status, "SUCCESS");
    assert.equal(result.httpStatusCode, 200);
    assert.ok(result.fullContent);
    assert.match(result.sha256Digest, /^[a-f0-9]{64}$/);
  });

  it("deve reportar status de configuração baseado na disponibilidade de chaves", () => {
    const engineWithKey = new E2BEngine({ apiKey: "mock-placeholder-key-valid" });
    assert.equal(engineWithKey.isConfigured(), true);
  });
});
