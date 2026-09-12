import { z } from "zod";
import { E2BMicroVMScraper, type MicroVMScrapeResult } from "../e2b-microvm-scraper.js";

export const E2BEngineConfigSchema = z.object({
  apiKey: z.string().optional(),
  apiKeys: z.array(z.string()).optional(),
  timeoutMs: z.number().int().default(30000),
  mockMode: z.boolean().default(false),
});

export type E2BEngineConfig = z.infer<typeof E2BEngineConfigSchema>;

/**
 * ⚡ E2BEngine
 * Motor de extração isolado em MicroVMs Firecracker (E2B Cloud).
 * Oferece IP de datacenter limpo, isolamento hermético, anti-bot bypass e destruição instantânea de sandbox.
 */
export class E2BEngine {
  private readonly scraper: E2BMicroVMScraper;
  private readonly timeoutMs: number;

  constructor(options: { apiKey?: string; apiKeys?: string[]; timeoutMs?: number; mockMode?: boolean } = {}) {
    this.timeoutMs = options.timeoutMs ?? 30000;
    this.scraper = new E2BMicroVMScraper({
      apiKey: options.apiKey,
      apiKeys: options.apiKeys,
      mockMode: options.mockMode,
    });
  }

  /**
   * Obtém o conteúdo HTML completo de uma URL através de uma MicroVM Firecracker isolada.
   */
  public async fetchUrl(url: string): Promise<string | null> {
    try {
      const result = await this.scraper.scrape({
        targetUrl: url,
        timeoutMs: this.timeoutMs,
      });

      if (result.status === "SUCCESS" && result.httpStatusCode >= 200 && result.httpStatusCode < 400) {
        return result.fullContent || result.htmlSnippet;
      }
      return null;
    } catch {
      return null;
    }
  }

  /**
   * Executa extração completa com telemetria e digest criptográfico SHA-256.
   */
  public async scrapeDetailed(url: string): Promise<MicroVMScrapeResult> {
    return this.scraper.scrape({
      targetUrl: url,
      timeoutMs: this.timeoutMs,
    });
  }

  public isConfigured(): boolean {
    return this.scraper.getKeyPoolStats().totalKeys > 0;
  }
}
