import { z } from "zod";

export const FirecrawlConfigSchema = z.object({
  apiKey: z.string().min(1),
  endpoint: z.string().url().default("https://api.firecrawl.dev/v1/scrape"),
  v2BaseUrl: z.string().url().default("https://api.firecrawl.dev/v2"),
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

export const FirecrawlV2ScrapeResultSchema = z.object({
  markdown: z.string().default(""),
  html: z.string().optional(),
  summary: z.string().optional(),
  links: z.array(z.string()).optional(),
  screenshot: z.string().optional(),
  images: z.array(z.string()).optional(),
  branding: z.record(z.unknown()).optional(),
  json: z.record(z.unknown()).optional(),
  metadata: z.record(z.unknown()).optional(),
}).passthrough();

export type FirecrawlV2ScrapeResult = z.infer<typeof FirecrawlV2ScrapeResultSchema>;

export const FirecrawlV2SearchResultItemSchema = z.object({
  id: z.string().optional(),
  url: z.string().url().optional(),
  title: z.string().optional(),
  description: z.string().optional(),
  markdown: z.string().optional(),
  snippet: z.string().optional(),
}).passthrough();

export type FirecrawlV2SearchResultItem = z.infer<typeof FirecrawlV2SearchResultItemSchema>;

export const FirecrawlV2SearchResponseSchema = z.object({
  success: z.boolean().default(true),
  results: z.array(FirecrawlV2SearchResultItemSchema).default([]),
  partial: z.boolean().optional(),
}).passthrough();

export type FirecrawlV2SearchResponse = z.infer<typeof FirecrawlV2SearchResponseSchema>;

export const FirecrawlV2MapRequestSchema = z.object({
  url: z.string().url(),
  limit: z.number().int().positive().default(5000),
  includeSubdomains: z.boolean().default(false),
  sitemap: z.enum(["include", "only", "skip"]).default("include"),
});

export type FirecrawlV2MapRequest = z.infer<typeof FirecrawlV2MapRequestSchema>;

export const FirecrawlV2MapResponseSchema = z.object({
  success: z.boolean().default(true),
  id: z.string().optional(),
  links: z.array(
    z.object({
      url: z.string(),
      title: z.string().optional(),
    }).passthrough()
  ).default([]),
}).passthrough();

export type FirecrawlV2MapResponse = z.infer<typeof FirecrawlV2MapResponseSchema>;

export const FirecrawlV2CrawlRequestSchema = z.object({
  url: z.string().url(),
  sitemap: z.enum(["include", "only", "skip"]).default("include"),
  crawlEntireDomain: z.boolean().default(false),
  limit: z.number().int().positive().default(5000),
  scrapeOptions: z.record(z.unknown()).optional(),
});

export type FirecrawlV2CrawlRequest = z.infer<typeof FirecrawlV2CrawlRequestSchema>;

export const FirecrawlV2CrawlResponseSchema = z.object({
  success: z.boolean().default(true),
  id: z.string().optional(),
  url: z.string().optional(),
}).passthrough();

export type FirecrawlV2CrawlResponse = z.infer<typeof FirecrawlV2CrawlResponseSchema>;

export const FirecrawlV2CrawlStatusResponseSchema = z.object({
  success: z.boolean().default(true),
  status: z.enum(["scraping", "completed", "failed", "cancelled"]).or(z.string()).optional(),
  completed: z.number().optional(),
  total: z.number().optional(),
  creditsUsed: z.number().optional(),
  expiresAt: z.string().optional(),
  next: z.string().nullable().optional(),
  data: z.array(z.record(z.unknown())).default([]),
  createdAt: z.string().optional(),
  duration: z.number().optional(),
}).passthrough();

export type FirecrawlV2CrawlStatusResponse = z.infer<typeof FirecrawlV2CrawlStatusResponseSchema>;

/**
 * 🔥 FirecrawlEngine v2.0
 * Motor de busca profunda, extração estruturada e scraping via Firecrawl v2 API.
 * 
 * Funcionalidades:
 * 1. Suporte nativo ao endpoint v2/search (web, news, images, com parsing JSON e Markdown).
 * 2. Developer search index (v2/search/developer) e Research papers search (v2/search/research/papers).
 * 3. Multi-Key Pool com rotação Round-Robin e failover automático entre múltiplas contas.
 * 4. Circuit Breaker com limites de tentativas e fallbacks resilientes.
 */
export class FirecrawlEngine {
  private config: FirecrawlConfig;
  private consecutiveFailures = 0;
  private isCircuitOpen = false;
  private keysPool: string[] = [];
  private keyIndex = 0;

  constructor(apiKeyOrOptions?: string | { apiKey?: string; apiKeys?: string[]; timeoutMs?: number }) {
    const explicitKeys: string[] = [];
    let customTimeoutMs: number | undefined;

    if (typeof apiKeyOrOptions === "string") {
      explicitKeys.push(apiKeyOrOptions);
    } else if (apiKeyOrOptions && typeof apiKeyOrOptions === "object") {
      if (apiKeyOrOptions.apiKey) explicitKeys.push(apiKeyOrOptions.apiKey);
      if (apiKeyOrOptions.apiKeys) explicitKeys.push(...apiKeyOrOptions.apiKeys);
      customTimeoutMs = apiKeyOrOptions.timeoutMs;
    }

    // Carrega variáveis do ambiente apenas se nenhuma chave explícita foi fornecida
    if (explicitKeys.length === 0) {
      if (typeof (process as any).loadEnvFile === "function") {
        try {
          (process as any).loadEnvFile(".env");
        } catch {
          // .env opcional
        }
      }

      if (process.env.FIRECRAWL_API_KEYS) {
        const parts = process.env.FIRECRAWL_API_KEYS.split(",").map((k) => k.trim()).filter(Boolean);
        explicitKeys.push(...parts);
      }

      if (process.env.FIRECRAWL_API_KEY) explicitKeys.push(process.env.FIRECRAWL_API_KEY.trim());
      if (process.env.FIRECRAWL_API_KEY_2) explicitKeys.push(process.env.FIRECRAWL_API_KEY_2.trim());
      if (process.env.FIRECRAWL_API_KEY_3) explicitKeys.push(process.env.FIRECRAWL_API_KEY_3.trim());
    }

    // Deduplicação preservando a ordem
    this.keysPool = Array.from(new Set(explicitKeys.filter((k) => k.length > 0)));
    if (this.keysPool.length === 0) {
      this.keysPool.push("fc-mock-key");
    }

    const primaryKey = this.keysPool[0];
    this.config = FirecrawlConfigSchema.parse({
      apiKey: primaryKey,
      timeoutMs: customTimeoutMs ?? 20000,
    });
  }

  public isConfigured(): boolean {
    return this.keysPool.some((k) => k.length > 0 && !k.includes("mock"));
  }

  public getPoolSize(): number {
    return this.keysPool.length;
  }

  private getNextKey(): string {
    if (this.keysPool.length === 0) return this.config.apiKey;
    const key = this.keysPool[this.keyIndex % this.keysPool.length];
    this.keyIndex++;
    return key;
  }

  private async executeWithKeyFailover<T>(operation: (key: string) => Promise<T>): Promise<T | null> {
    if (this.isCircuitOpen || !this.isConfigured()) {
      return null;
    }

    const maxAttempts = Math.min(this.config.maxRetries, Math.max(1, this.keysPool.length));

    for (let attempt = 0; attempt < maxAttempts; attempt++) {
      const key = this.getNextKey();
      try {
        const result = await operation(key);
        this.recordSuccess();
        return result;
      } catch {
        this.recordFailure();
      }
    }

    return null;
  }

  /**
   * Scrape de URL simples via v1/scrape
   */
  public async scrapeUrl(
    url: string,
    options: { formats?: Array<"markdown" | "html">; onlyMainContent?: boolean } = {},
  ): Promise<FirecrawlScrapeResult | null> {
    return this.executeWithKeyFailover(async (apiKey) => {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), this.config.timeoutMs);

      try {
        const response = await fetch(this.config.endpoint, {
          method: "POST",
          signal: controller.signal,
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${apiKey}`,
            "User-Agent": "SKI-Ultramax-Skill-Scraper/2.0",
          },
          body: JSON.stringify({
            url,
            formats: options.formats ?? ["markdown"],
            onlyMainContent: options.onlyMainContent ?? true,
          }),
        });

        if (!response.ok) {
          throw new Error(`Firecrawl scrape error HTTP ${response.status}`);
        }

        const data = (await response.json()) as { success?: boolean; data?: unknown };
        if (!data.success || !data.data) {
          throw new Error("Invalid Firecrawl response format");
        }

        const parsed = FirecrawlScrapeResultSchema.safeParse(data.data);
        if (!parsed.success) {
          throw new Error("Failed schema validation for Firecrawl scrape result");
        }

        return parsed.data;
      } finally {
        clearTimeout(timer);
      }
    });
  }

  /**
   * Scrape completo Firecrawl v2 com suporte a múltiplos formatos (markdown, html, summary, branding, JSON extract, screenshot)
   */
  public async scrapeV2(
    url: string,
    options: {
      formats?: Array<string | Record<string, unknown>>;
      parsers?: string[];
      maxAge?: number;
      onlyMainContent?: boolean;
    } = {}
  ): Promise<FirecrawlV2ScrapeResult | null> {
    const endpoint = `${this.config.v2BaseUrl}/scrape`;

    return this.executeWithKeyFailover(async (apiKey) => {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), this.config.timeoutMs);

      try {
        const response = await fetch(endpoint, {
          method: "POST",
          signal: controller.signal,
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${apiKey}`,
            "User-Agent": "SKI-Firecrawl-Engine/2.0",
          },
          body: JSON.stringify({
            url,
            onlyMainContent: options.onlyMainContent ?? true,
            maxAge: options.maxAge,
            parsers: options.parsers,
            formats: options.formats ?? ["markdown", "html", "summary", "branding"],
          }),
        });

        if (!response.ok) {
          throw new Error(`Firecrawl scrapeV2 error HTTP ${response.status}`);
        }

        const data = (await response.json()) as { success?: boolean; data?: unknown };
        if (!data.success || !data.data) {
          throw new Error("Invalid Firecrawl v2 scrape response format");
        }

        const parsed = FirecrawlV2ScrapeResultSchema.safeParse(data.data);
        if (!parsed.success) {
          throw new Error("Failed schema validation for Firecrawl v2 scrape result");
        }

        return parsed.data;
      } finally {
        clearTimeout(timer);
      }
    });
  }

  /**
   * Busca Global v2 (Web, Notícias, Imagens)
   */
  public async searchV2(
    query: string,
    options: {
      sources?: Array<"web" | "news" | "images">;
      limit?: number;
      onlyMainContent?: boolean;
    } = {}
  ): Promise<FirecrawlV2SearchResponse | null> {
    const endpoint = `${this.config.v2BaseUrl}/search`;

    return this.executeWithKeyFailover(async (apiKey) => {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), this.config.timeoutMs);

      try {
        const response = await fetch(endpoint, {
          method: "POST",
          signal: controller.signal,
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${apiKey}`,
            "User-Agent": "SKI-Firecrawl-Engine/2.0",
          },
          body: JSON.stringify({
            query,
            sources: options.sources ?? ["web", "news"],
            limit: options.limit ?? 20,
            scrapeOptions: {
              onlyMainContent: options.onlyMainContent ?? true,
              formats: ["markdown", "summary"],
            },
          }),
        });

        if (!response.ok) {
          throw new Error(`Firecrawl searchV2 error HTTP ${response.status}`);
        }

        const data = await response.json();
        const parsed = FirecrawlV2SearchResponseSchema.safeParse(data);
        if (!parsed.success) {
          throw new Error("Firecrawl searchV2 response did not match schema");
        }

        return parsed.data;
      } finally {
        clearTimeout(timer);
      }
    });
  }

  /**
   * Busca no Developer Index (v2/search/developer) para documentações técnicas e SDKs
   */
  public async searchDeveloper(query: string): Promise<FirecrawlV2SearchResponse | null> {
    const endpoint = `${this.config.v2BaseUrl}/search/developer`;

    return this.executeWithKeyFailover(async (apiKey) => {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), this.config.timeoutMs);

      try {
        const response = await fetch(endpoint, {
          method: "POST",
          signal: controller.signal,
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${apiKey}`,
            "User-Agent": "SKI-Firecrawl-Engine/2.0",
          },
          body: JSON.stringify({ query }),
        });

        if (!response.ok) {
          throw new Error(`Firecrawl searchDeveloper error HTTP ${response.status}`);
        }

        const data = await response.json();
        const parsed = FirecrawlV2SearchResponseSchema.safeParse(data);
        if (!parsed.success) {
          throw new Error("Firecrawl searchDeveloper response did not match schema");
        }

        return parsed.data;
      } finally {
        clearTimeout(timer);
      }
    });
  }

  /**
   * Busca de Papers Acadêmicos e Artigos Científicos (v2/search/research/papers)
   */
  public async searchResearchPapers(query: string, k = 10): Promise<FirecrawlV2SearchResponse | null> {
    const queryEncoded = encodeURIComponent(query);
    const endpoint = `${this.config.v2BaseUrl}/search/research/papers?query=${queryEncoded}&k=${k}`;

    return this.executeWithKeyFailover(async (apiKey) => {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), this.config.timeoutMs);

      try {
        const response = await fetch(endpoint, {
          method: "GET",
          signal: controller.signal,
          headers: {
            Authorization: `Bearer ${apiKey}`,
            "User-Agent": "SKI-Firecrawl-Engine/2.0",
          },
        });

        if (!response.ok) {
          throw new Error(`Firecrawl searchResearchPapers error HTTP ${response.status}`);
        }

        const data = await response.json();
        const parsed = FirecrawlV2SearchResponseSchema.safeParse(data);
        if (!parsed.success) {
          throw new Error("Firecrawl searchResearchPapers response did not match schema");
        }

        return parsed.data;
      } finally {
        clearTimeout(timer);
      }
    });
  }

  /**
   * Mapeamento de URLs via Firecrawl v2/map
   */
  public async mapV2(
    url: string,
    options: {
      limit?: number;
      includeSubdomains?: boolean;
      sitemap?: "include" | "only" | "skip";
    } = {}
  ): Promise<FirecrawlV2MapResponse | null> {
    const endpoint = `${this.config.v2BaseUrl}/map`;

    return this.executeWithKeyFailover(async (apiKey) => {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), this.config.timeoutMs);

      try {
        const response = await fetch(endpoint, {
          method: "POST",
          signal: controller.signal,
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${apiKey}`,
            "User-Agent": "SKI-Firecrawl-Engine/2.0",
          },
          body: JSON.stringify({
            url,
            limit: options.limit ?? 5000,
            includeSubdomains: options.includeSubdomains ?? false,
            sitemap: options.sitemap ?? "include",
          }),
        });

        if (!response.ok) {
          throw new Error(`Firecrawl mapV2 error HTTP ${response.status}`);
        }

        const data = await response.json();
        const parsed = FirecrawlV2MapResponseSchema.safeParse(data);
        if (!parsed.success) {
          throw new Error("Firecrawl mapV2 response did not match schema");
        }

        return parsed.data;
      } finally {
        clearTimeout(timer);
      }
    });
  }

  /**
   * Crawl profundo de domínios via Firecrawl v2/crawl
   */
  public async crawlV2(
    url: string,
    options: {
      limit?: number;
      crawlEntireDomain?: boolean;
      sitemap?: "include" | "only" | "skip";
      scrapeOptions?: Record<string, unknown>;
    } = {}
  ): Promise<FirecrawlV2CrawlResponse | null> {
    const endpoint = `${this.config.v2BaseUrl}/crawl`;

    return this.executeWithKeyFailover(async (apiKey) => {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), this.config.timeoutMs);

      try {
        const response = await fetch(endpoint, {
          method: "POST",
          signal: controller.signal,
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${apiKey}`,
            "User-Agent": "SKI-Firecrawl-Engine/2.0",
          },
          body: JSON.stringify({
            url,
            limit: options.limit ?? 5000,
            crawlEntireDomain: options.crawlEntireDomain ?? false,
            sitemap: options.sitemap ?? "include",
            scrapeOptions: options.scrapeOptions ?? {
              onlyMainContent: true,
              formats: ["markdown"],
            },
          }),
        });

        if (!response.ok) {
          throw new Error(`Firecrawl crawlV2 error HTTP ${response.status}`);
        }

        const data = await response.json();
        const parsed = FirecrawlV2CrawlResponseSchema.safeParse(data);
        if (!parsed.success) {
          throw new Error("Firecrawl crawlV2 response did not match schema");
        }

        return parsed.data;
      } finally {
        clearTimeout(timer);
      }
    });
  }

  /**
   * Consulta status e dados de um crawl em andamento ou concluído (v2/crawl/{id})
   */
  public async getCrawlStatus(crawlId: string): Promise<FirecrawlV2CrawlStatusResponse | null> {
    const endpoint = `${this.config.v2BaseUrl}/crawl/${crawlId}`;

    return this.executeWithKeyFailover(async (apiKey) => {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), this.config.timeoutMs);

      try {
        const response = await fetch(endpoint, {
          method: "GET",
          signal: controller.signal,
          headers: {
            Authorization: `Bearer ${apiKey}`,
            "User-Agent": "SKI-Firecrawl-Engine/2.0",
          },
        });

        if (!response.ok) {
          throw new Error(`Firecrawl getCrawlStatus error HTTP ${response.status}`);
        }

        const data = await response.json();
        const parsed = FirecrawlV2CrawlStatusResponseSchema.safeParse(data);
        if (!parsed.success) {
          throw new Error("Firecrawl getCrawlStatus response did not match schema");
        }

        return parsed.data;
      } finally {
        clearTimeout(timer);
      }
    });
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
