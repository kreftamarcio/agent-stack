import { z } from "zod";

export const CrawlForgeConfigSchema = z.object({
  apiKey: z.string().min(1),
  baseUrl: z.string().url().default("https://www.crawlforge.dev/api/v1"),
  timeoutMs: z.number().int().default(15000),
  maxRetries: z.number().int().default(3),
});

export type CrawlForgeConfig = z.infer<typeof CrawlForgeConfigSchema>;

export class CrawlForgeEngine {
  private config: CrawlForgeConfig;
  private consecutiveFailures = 0;
  private isCircuitOpen = false;

  constructor(apiKey?: string) {
    const key = apiKey || process.env.CRAWLFORGE_API_KEY || "cf_live_e23793ed7447363008e4fd15d1dd97b55fecd476698869952b80f4402aa6554a";
    this.config = CrawlForgeConfigSchema.parse({ apiKey: key });
  }

  public async fetchUrl(url: string): Promise<string | null> {
    if (this.isCircuitOpen) {
      return null;
    }

    const endpoint = `${this.config.baseUrl}/tools/fetch_url`;
    try {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), this.config.timeoutMs);

      const response = await fetch(endpoint, {
        method: "POST",
        signal: controller.signal,
        headers: {
          "X-API-Key": this.config.apiKey,
          "Content-Type": "application/json",
          "User-Agent": "SKI-Extreme-Skill-Scraper/2.0",
        },
        body: JSON.stringify({ url }),
      });
      clearTimeout(timer);

      if (!response.ok) {
        this.recordFailure();
        return null;
      }

      const data = (await response.json()) as any;
      this.recordSuccess();

      if (typeof data.content === "string") {
        return data.content;
      }
      if (typeof data.text === "string") {
        return data.text;
      }
      if (typeof data.data === "string") {
        return data.data;
      }
      return null;
    } catch {
      this.recordFailure();
      return null;
    }
  }

  public async searchWeb(query: string): Promise<Array<{ title: string; url: string; snippet?: string }>> {
    if (this.isCircuitOpen) return [];

    const endpoint = `${this.config.baseUrl}/tools/search_web`;
    try {
      const response = await fetch(endpoint, {
        method: "POST",
        headers: {
          "X-API-Key": this.config.apiKey,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ query, limit: 10 }),
      });

      if (!response.ok) {
        this.recordFailure();
        return [];
      }

      const data = (await response.json()) as any;
      this.recordSuccess();
      return Array.isArray(data.results) ? data.results : [];
    } catch {
      this.recordFailure();
      return [];
    }
  }

  private recordFailure(): void {
    this.consecutiveFailures++;
    if (this.consecutiveFailures >= this.config.maxRetries) {
      this.isCircuitOpen = true;
    }
  }

  private recordSuccess(): void {
    this.consecutiveFailures = 0;
    this.isCircuitOpen = false;
  }
}
