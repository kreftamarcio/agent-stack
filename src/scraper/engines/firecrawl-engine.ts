import { z } from "zod";

export const FirecrawlConfigSchema = z.object({
  apiKey: z.string().min(1),
  endpoint: z.string().url().default("https://api.firecrawl.dev/v1/scrape"),
  timeoutMs: z.number().int().default(20000),
  maxRetries: z.number().int().default(3),
});

export type FirecrawlConfig = z.infer<typeof FirecrawlConfigSchema>;

export const FirecrawlScrapeResultSchema = z.object({
  markdown: z.string().default(""),
  html: z.string().optional(),
  metadata: z
    .object({
      title: z.string().optional(),
      description: z.string().optional(),
      language: z.string().optional(),
      sourceURL: z.string().optional(),
      statusCode: z.number().optional(),
    })
    .passthrough()
    .optional(),
});

export type FirecrawlScrapeResult = z.infer<typeof FirecrawlScrapeResultSchema>;

export class FirecrawlEngine {
  private config: FirecrawlConfig;
  private consecutiveFailures = 0;
  private isCircuitOpen = false;

  constructor(apiKey?: string) {
    if (!process.env.FIRECRAWL_API_KEY && typeof (process as any).loadEnvFile === "function") {
      try {
        (process as any).loadEnvFile(".env");
      } catch {
        // .env opcional
      }
    }
    const key = apiKey || process.env.FIRECRAWL_API_KEY || "fc-mock-key";
    this.config = FirecrawlConfigSchema.parse({ apiKey: key });
  }

  public isConfigured(): boolean {
    return Boolean(this.config.apiKey && !this.config.apiKey.includes("mock"));
  }

  public async scrapeUrl(
    url: string,
    options: { formats?: Array<"markdown" | "html">; onlyMainContent?: boolean } = {},
  ): Promise<FirecrawlScrapeResult | null> {
    if (this.isCircuitOpen || !this.isConfigured()) {
      return null;
    }

    try {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), this.config.timeoutMs);

      const response = await fetch(this.config.endpoint, {
        method: "POST",
        signal: controller.signal,
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${this.config.apiKey}`,
          "User-Agent": "SKI-Ultramax-Skill-Scraper/2.0",
        },
        body: JSON.stringify({
          url,
          formats: options.formats ?? ["markdown"],
          onlyMainContent: options.onlyMainContent ?? true,
        }),
      });
      clearTimeout(timer);

      if (!response.ok) {
        this.recordFailure();
        return null;
      }

      const data = (await response.json()) as { success?: boolean; data?: unknown };
      this.recordSuccess();

      if (!data.success || !data.data) {
        return null;
      }

      const parsed = FirecrawlScrapeResultSchema.safeParse(data.data);
      if (parsed.success) {
        return parsed.data;
      }
      return null;
    } catch {
      this.recordFailure();
      return null;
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
