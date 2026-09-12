import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  FirecrawlEngine,
  FirecrawlConfigSchema,
  FirecrawlV2SearchResponseSchema,
  FirecrawlV2ScrapeResultSchema,
  FirecrawlV2MapResponseSchema,
  FirecrawlV2CrawlResponseSchema,
  FirecrawlV2CrawlStatusResponseSchema,
} from "./firecrawl-engine.js";

describe("🔥 FirecrawlEngine v2.0 — Multi-Key Search & Scrape", () => {
  it("deve validar schemas de configuração com valores padrão", () => {
    const config = FirecrawlConfigSchema.parse({ apiKey: "fc-test-key" });
    assert.equal(config.endpoint, "https://api.firecrawl.dev/v1/scrape");
    assert.equal(config.v2BaseUrl, "https://api.firecrawl.dev/v2");
    assert.equal(config.timeoutMs, 20000);
    assert.equal(config.maxRetries, 3);
  });

  it("deve reportar isConfigured() = false para chaves contendo 'mock'", () => {
    const engine = new FirecrawlEngine("fc-mock-key");
    assert.equal(engine.isConfigured(), false);
  });

  it("deve carregar e deduplicar chaves múltiplas no pool", () => {
    const engine = new FirecrawlEngine({
      apiKeys: ["fc-key-1", "fc-key-2", "fc-key-1", "fc-key-3"],
    });
    assert.equal(engine.isConfigured(), true);
    assert.ok(engine.getPoolSize() >= 3);
  });

  it("deve validar respostas v2 contra FirecrawlV2SearchResponseSchema", () => {
    const sampleResponse = {
      success: true,
      results: [
        {
          id: "doc:123",
          url: "https://docs.e2b.dev",
          title: "E2B Documentation",
          snippet: "Cloud sandboxes for AI agents",
        },
      ],
    };

    const parsed = FirecrawlV2SearchResponseSchema.parse(sampleResponse);
    assert.equal(parsed.success, true);
    assert.equal(parsed.results.length, 1);
    assert.equal(parsed.results[0].title, "E2B Documentation");
  });

  it("deve validar FirecrawlV2ScrapeResultSchema com campos estendidos v2", () => {
    const sampleV2 = {
      markdown: "# Header\nContent",
      html: "<h1>Header</h1><p>Content</p>",
      summary: "Short summary",
      branding: {
        colorScheme: "dark",
        colors: { primary: "#ff4400" },
      },
      links: ["https://example.com/about"],
    };

    const parsed = FirecrawlV2ScrapeResultSchema.parse(sampleV2);
    assert.equal(parsed.markdown, "# Header\nContent");
    assert.equal(parsed.summary, "Short summary");
    assert.equal(parsed.links?.length, 1);
  });

  it("deve retornar null em scrapeV2 quando mock/desconfigurado sem exceções", async () => {
    const engine = new FirecrawlEngine("fc-mock-key");
    const result = await engine.scrapeV2("https://example.com");
    assert.equal(result, null);
  });

  it("deve validar schemas de resposta de mapV2 e crawlV2", () => {
    const mapResp = {
      success: true,
      id: "map-id-123",
      links: [{ url: "https://example.com/sub", title: "Subpage" }],
    };
    const parsedMap = FirecrawlV2MapResponseSchema.parse(mapResp);
    assert.equal(parsedMap.success, true);
    assert.equal(parsedMap.links.length, 1);

    const crawlResp = {
      success: true,
      id: "crawl-id-456",
      url: "https://api.firecrawl.dev/v2/crawl/crawl-id-456",
    };
    const parsedCrawl = FirecrawlV2CrawlResponseSchema.parse(crawlResp);
    assert.equal(parsedCrawl.success, true);
    assert.equal(parsedCrawl.id, "crawl-id-456");
  });

  it("deve validar schema de getCrawlStatus com resposta de sucesso", () => {
    const statusResp = {
      success: true,
      status: "completed",
      completed: 1,
      total: 1,
      creditsUsed: 1,
      data: [
        {
          markdown: "# Example Domain",
          metadata: { title: "Example Domain", statusCode: 200 },
        },
      ],
      duration: 1.5,
    };
    const parsedStatus = FirecrawlV2CrawlStatusResponseSchema.parse(statusResp);
    assert.equal(parsedStatus.success, true);
    assert.equal(parsedStatus.status, "completed");
    assert.equal(parsedStatus.data.length, 1);
  });

  it("deve retornar null em mapV2, crawlV2 e getCrawlStatus quando mock/desconfigurado sem exceções", async () => {
    const engine = new FirecrawlEngine("fc-mock-key");
    assert.equal(await engine.mapV2("https://example.com"), null);
    assert.equal(await engine.crawlV2("https://example.com"), null);
    assert.equal(await engine.getCrawlStatus("test-crawl-id"), null);
  });
});


