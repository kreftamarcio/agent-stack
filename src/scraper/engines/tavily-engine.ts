import { z } from "zod";

export const TavilyConfigSchema = z.object({
  apiKey: z.string().min(1),
  endpoint: z.string().url().default("https://api.tavily.com/search"),
  timeoutMs: z.number().int().default(15000),
  maxResults: z.number().int().min(1).max(20).default(10),
  maxRetries: z.number().int().default(3),
});

export type TavilyConfig = z.infer<typeof TavilyConfigSchema>;

export const TavilySearchResultSchema = z.object({
  title: z.string(),
  url: z.string().url(),
  content: z.string().default(""),
  score: z.number().optional(),
  rawContent: z.string().optional(),
});

export type TavilySearchResult = z.infer<typeof TavilySearchResultSchema>;

export class TavilyEngine {
  private config: TavilyConfig;
  private consecutiveFailures = 0;
  private isCircuitOpen = false;

  constructor(apiKey?: string) {
    if (!process.env.TAVILY_API_KEY && typeof (process as any).loadEnvFile === "function") {
      try {
        (process as any).loadEnvFile(".env");
      } catch {
        // .env opcional
      }
    }
    const key = apiKey || process.env.TAVILY_API_KEY || "tvly-mock-key";
    this.config = TavilyConfigSchema.parse({ apiKey: key });
  }

  public isConfigured(): boolean {
    return Boolean(this.config.apiKey && !this.config.apiKey.includes("mock"));
  }

  public async search(
    query: string,
    options: { maxResults?: number; searchDepth?: "basic" | "advanced"; includeRawContent?: boolean } = {},
  ): Promise<TavilySearchResult[]> {
    if (this.isCircuitOpen || !this.isConfigured()) {
      return [];
    }

    try {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), this.config.timeoutMs);

      const response = await fetch(this.config.endpoint, {
        method: "POST",
        signal: controller.signal,
        headers: {
          "Content-Type": "application/json",
          "User-Agent": "SKI-Ultramax-Skill-Scraper/2.0",
        },
        body: JSON.stringify({
          api_key: this.config.apiKey,
          query,
          search_depth: options.searchDepth ?? "advanced",
          include_raw_content: options.includeRawContent ?? false,
          max_results: options.maxResults ?? this.config.maxResults,
        }),
      });
      clearTimeout(timer);

      if (!response.ok) {
        this.recordFailure();
        return [];
      }

      const data = (await response.json()) as { results?: unknown[] };
      this.recordSuccess();

      if (!data.results || !Array.isArray(data.results)) {
        return [];
      }

      const parsed: TavilySearchResult[] = [];
      for (const item of data.results) {
        const res = TavilySearchResultSchema.safeParse(item);
        if (res.success) {
          parsed.push(res.data);
        }
      }
      return parsed;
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
