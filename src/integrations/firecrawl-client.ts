import { z } from 'zod';

/**
 * Contratos Estritos Zod para Firecrawl v2 API & MCP Bridge
 */

export const FirecrawlScrapeFormatEnum = z.enum([
  'markdown',
  'html',
  'rawHtml',
  'links',
  'screenshot',
  'extract',
  'json'
]);

export const FirecrawlScrapeOptionsSchema = z.object({
  url: z.string().url('A propriedade url deve ser uma URL HTTP/HTTPS válida'),
  onlyMainContent: z.boolean().optional().default(true),
  maxAge: z.number().int().nonnegative().optional().default(172800000), // 48h cache default
  parsers: z.array(z.string()).optional().default(['pdf']),
  formats: z.array(FirecrawlScrapeFormatEnum).optional().default(['markdown']),
  waitFor: z.number().int().min(0).max(30000).optional(),
  timeout: z.number().int().min(1000).max(120000).optional().default(30000)
});

export type FirecrawlScrapeOptions = z.infer<typeof FirecrawlScrapeOptionsSchema>;

export const FirecrawlMetadataSchema = z.object({
  title: z.string().optional().nullable(),
  description: z.string().optional().nullable(),
  language: z.string().optional().nullable(),
  sourceURL: z.string().optional().nullable(),
  url: z.string().optional().nullable(),
  statusCode: z.number().optional().nullable(),
  error: z.string().optional().nullable(),
  scrapeId: z.string().optional().nullable()
}).passthrough();

export const FirecrawlScrapeDataSchema = z.object({
  markdown: z.string().optional().nullable(),
  html: z.string().optional().nullable(),
  rawHtml: z.string().optional().nullable(),
  links: z.array(z.string()).optional().nullable(),
  metadata: FirecrawlMetadataSchema.optional()
}).passthrough();

export const FirecrawlScrapeResponseSchema = z.object({
  success: z.boolean(),
  data: FirecrawlScrapeDataSchema.optional(),
  error: z.string().optional().nullable(),
  code: z.string().optional().nullable(),
  details: z.array(z.any()).optional().nullable()
});

export type FirecrawlScrapeResponse = z.infer<typeof FirecrawlScrapeResponseSchema>;

export const FirecrawlSearchOptionsSchema = z.object({
  query: z.string().min(1, 'A query de busca não pode estar vazia'),
  limit: z.number().int().min(1).max(50).optional().default(10),
  scrapeOptions: z.object({
    formats: z.array(FirecrawlScrapeFormatEnum).optional().default(['markdown'])
  }).optional(),
  sources: z.array(z.string()).optional(),
  categories: z.array(z.string()).optional(),
  timeout: z.number().int().min(1000).max(120000).optional().default(30000)
});

export type FirecrawlSearchOptions = z.infer<typeof FirecrawlSearchOptionsSchema>;

export const FirecrawlSearchResultItemSchema = z.object({
  url: z.string().optional().nullable(),
  title: z.string().optional().nullable(),
  description: z.string().optional().nullable(),
  position: z.number().optional().nullable(),
  markdown: z.string().optional().nullable()
}).passthrough();

export const FirecrawlSearchResponseSchema = z.object({
  success: z.boolean(),
  data: z.object({
    web: z.array(FirecrawlSearchResultItemSchema).optional()
  }).passthrough().optional(),
  error: z.string().optional().nullable(),
  code: z.string().optional().nullable()
});

export type FirecrawlSearchResponse = z.infer<typeof FirecrawlSearchResponseSchema>;

export const FirecrawlAgentOptionsSchema = z.object({
  prompt: z.string().min(1, 'O prompt de pesquisa não pode estar vazio'),
  urls: z.array(z.string().url()).optional(),
  schema: z.record(z.any()).optional()
});

export type FirecrawlAgentOptions = z.infer<typeof FirecrawlAgentOptionsSchema>;

export const FirecrawlAgentStartResponseSchema = z.object({
  success: z.boolean(),
  id: z.string().optional(),
  threadId: z.string().optional(),
  threadTurn: z.number().optional(),
  error: z.string().optional().nullable()
});

export type FirecrawlAgentStartResponse = z.infer<typeof FirecrawlAgentStartResponseSchema>;

export const FirecrawlAgentStatusResponseSchema = z.object({
  success: z.boolean(),
  status: z.enum(['processing', 'completed', 'failed']).or(z.string()).optional(),
  data: z.any().optional(),
  error: z.string().optional().nullable()
}).passthrough();

export type FirecrawlAgentStatusResponse = z.infer<typeof FirecrawlAgentStatusResponseSchema>;

export const FirecrawlCreditUsageResponseSchema = z.object({
  success: z.boolean(),
  data: z.object({
    remaining_credits: z.number(),
    plan_credits: z.number(),
    billing_period_start: z.string().optional(),
    billing_period_end: z.string().optional()
  }).optional(),
  error: z.string().optional().nullable()
}).passthrough();

export type FirecrawlCreditUsageResponse = z.infer<typeof FirecrawlCreditUsageResponseSchema>;

/**
 * Circuit Breaker para chamadas de rede resilientes
 */
export class CircuitBreaker {
  private failureCount = 0;
  private state: 'CLOSED' | 'OPEN' | 'HALF_OPEN' = 'CLOSED';
  private lastStateChange = Date.now();

  constructor(
    private readonly failureThreshold = 3,
    private readonly resetTimeoutMs = 15000
  ) {}

  public recordSuccess(): void {
    this.failureCount = 0;
    this.state = 'CLOSED';
  }

  public recordFailure(): void {
    this.failureCount++;
    if (this.failureCount >= this.failureThreshold) {
      this.state = 'OPEN';
      this.lastStateChange = Date.now();
    }
  }

  public canExecute(): boolean {
    if (this.state === 'CLOSED') return true;
    if (this.state === 'OPEN') {
      if (Date.now() - this.lastStateChange > this.resetTimeoutMs) {
        this.state = 'HALF_OPEN';
        return true;
      }
      return false;
    }
    return true;
  }

  public getState(): 'CLOSED' | 'OPEN' | 'HALF_OPEN' {
    return this.state;
  }

  public reset(): void {
    this.failureCount = 0;
    this.state = 'CLOSED';
  }
}

/**
 * FirecrawlClient — Cliente canônico com resiliência, validação estrita e backoff
 */
export class FirecrawlClient {
  private readonly apiKey: string;
  private readonly baseUrl: string;
  private readonly breaker: CircuitBreaker;

  constructor(options?: { apiKey?: string; baseUrl?: string; failureThreshold?: number }) {
    this.apiKey = options?.apiKey !== undefined ? options.apiKey : (process.env.FIRECRAWL_API_KEY || '');
    this.baseUrl = options?.baseUrl || 'https://api.firecrawl.dev/v2';
    this.breaker = new CircuitBreaker(options?.failureThreshold ?? 3);
  }

  public getCircuitBreakerState(): string {
    return this.breaker.getState();
  }

  public async scrape(rawOptions: unknown): Promise<FirecrawlScrapeResponse> {
    const validated = FirecrawlScrapeOptionsSchema.safeParse(rawOptions);
    if (!validated.success) {
      return {
        success: false,
        error: 'Invalid input: ' + validated.error.errors.map(e => `${e.path.join('.')}: ${e.message}`).join(', '),
        code: 'BAD_REQUEST',
        details: validated.error.errors
      };
    }

    if (!this.apiKey) {
      return {
        success: false,
        error: 'FIRECRAWL_API_KEY is not configured',
        code: 'AUTH_MISSING'
      };
    }

    if (!this.breaker.canExecute()) {
      return {
        success: false,
        error: 'Circuit breaker is OPEN. Firecrawl API requests temporarily suspended.',
        code: 'CIRCUIT_BREAKER_OPEN'
      };
    }

    const { url, onlyMainContent, maxAge, parsers, formats, waitFor, timeout } = validated.data;
    const bodyPayload: Record<string, unknown> = {
      url,
      onlyMainContent,
      maxAge,
      parsers,
      formats
    };
    if (waitFor) bodyPayload.waitFor = waitFor;

    let lastError: Error | null = null;
    const maxAttempts = 3;

    for (let attempt = 1; attempt <= maxAttempts; attempt++) {
      try {
        const controller = new AbortController();
        const timer = setTimeout(() => controller.abort(), timeout);

        const response = await fetch(`${this.baseUrl}/scrape`, {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${this.apiKey}`,
            'Content-Type': 'application/json'
          },
          body: JSON.stringify(bodyPayload),
          signal: controller.signal
        });

        clearTimeout(timer);

        const json = await response.json().catch(() => null);

        if (!response.ok) {
          if (response.status >= 500) {
            this.breaker.recordFailure();
            if (attempt < maxAttempts) {
              await new Promise(r => setTimeout(r, Math.pow(2, attempt) * 300));
              continue;
            }
          }
          const parsed = FirecrawlScrapeResponseSchema.safeParse(json);
          if (parsed.success) return parsed.data;

          return {
            success: false,
            error: json?.error || `HTTP ${response.status}: ${response.statusText}`,
            code: json?.code || `HTTP_${response.status}`
          };
        }

        const parsed = FirecrawlScrapeResponseSchema.safeParse(json);
        if (!parsed.success) {
          return {
            success: false,
            error: 'Failed to validate Firecrawl response schema: ' + parsed.error.message,
            code: 'SCHEMA_MISMATCH'
          };
        }

        this.breaker.recordSuccess();
        return parsed.data;

      } catch (err: unknown) {
        lastError = err instanceof Error ? err : new Error(String(err));
        this.breaker.recordFailure();
        if (attempt < maxAttempts) {
          await new Promise(r => setTimeout(r, Math.pow(2, attempt) * 300));
        }
      }
    }

    return {
      success: false,
      error: lastError?.message || 'Unknown network error',
      code: 'NETWORK_FAILURE'
    };
  }

  public async search(rawOptions: unknown): Promise<FirecrawlSearchResponse> {
    const validated = FirecrawlSearchOptionsSchema.safeParse(rawOptions);
    if (!validated.success) {
      return {
        success: false,
        error: 'Invalid input: ' + validated.error.errors.map(e => `${e.path.join('.')}: ${e.message}`).join(', '),
        code: 'BAD_REQUEST'
      };
    }

    if (!this.apiKey) {
      return {
        success: false,
        error: 'FIRECRAWL_API_KEY is not configured',
        code: 'AUTH_MISSING'
      };
    }

    if (!this.breaker.canExecute()) {
      return {
        success: false,
        error: 'Circuit breaker is OPEN. Firecrawl API requests temporarily suspended.',
        code: 'CIRCUIT_BREAKER_OPEN'
      };
    }

    const { query, limit, scrapeOptions, sources, categories, timeout } = validated.data;
    const bodyPayload: Record<string, unknown> = {
      query,
      limit
    };
    if (scrapeOptions) bodyPayload.scrapeOptions = scrapeOptions;
    if (sources) bodyPayload.sources = sources;
    if (categories) bodyPayload.categories = categories;

    let lastError: Error | null = null;
    const maxAttempts = 3;

    for (let attempt = 1; attempt <= maxAttempts; attempt++) {
      try {
        const controller = new AbortController();
        const timer = setTimeout(() => controller.abort(), timeout);

        const response = await fetch(`${this.baseUrl}/search`, {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${this.apiKey}`,
            'Content-Type': 'application/json'
          },
          body: JSON.stringify(bodyPayload),
          signal: controller.signal
        });

        clearTimeout(timer);

        const json = await response.json().catch(() => null);

        if (!response.ok) {
          if (response.status >= 500) {
            this.breaker.recordFailure();
            if (attempt < maxAttempts) {
              await new Promise(r => setTimeout(r, Math.pow(2, attempt) * 300));
              continue;
            }
          }
          const parsed = FirecrawlSearchResponseSchema.safeParse(json);
          if (parsed.success) return parsed.data;

          return {
            success: false,
            error: json?.error || `HTTP ${response.status}: ${response.statusText}`,
            code: json?.code || `HTTP_${response.status}`
          };
        }

        const parsed = FirecrawlSearchResponseSchema.safeParse(json);
        if (!parsed.success) {
          return {
            success: false,
            error: 'Failed to validate Firecrawl search response schema: ' + parsed.error.message,
            code: 'SCHEMA_MISMATCH'
          };
        }

        this.breaker.recordSuccess();
        return parsed.data;

      } catch (err: unknown) {
        lastError = err instanceof Error ? err : new Error(String(err));
        this.breaker.recordFailure();
        if (attempt < maxAttempts) {
          await new Promise(r => setTimeout(r, Math.pow(2, attempt) * 300));
        }
      }
    }

    return {
      success: false,
      error: lastError?.message || 'Unknown network error',
      code: 'NETWORK_FAILURE'
    };
  }

  public async startAgent(rawOptions: unknown): Promise<FirecrawlAgentStartResponse> {
    const validated = FirecrawlAgentOptionsSchema.safeParse(rawOptions);
    if (!validated.success) {
      return {
        success: false,
        error: 'Invalid input: ' + validated.error.errors.map(e => `${e.path.join('.')}: ${e.message}`).join(', ')
      };
    }

    if (!this.apiKey) {
      return {
        success: false,
        error: 'FIRECRAWL_API_KEY is not configured'
      };
    }

    if (!this.breaker.canExecute()) {
      return {
        success: false,
        error: 'Circuit breaker is OPEN. Firecrawl API requests temporarily suspended.'
      };
    }

    try {
      const response = await fetch(`${this.baseUrl}/agent`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${this.apiKey}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(validated.data)
      });

      const json = await response.json().catch(() => null);
      if (!response.ok) {
        return {
          success: false,
          error: json?.error || `HTTP ${response.status}: ${response.statusText}`
        };
      }

      const parsed = FirecrawlAgentStartResponseSchema.safeParse(json);
      if (!parsed.success) {
        return {
          success: false,
          error: 'Failed to validate agent response schema: ' + parsed.error.message
        };
      }

      this.breaker.recordSuccess();
      return parsed.data;
    } catch (err: unknown) {
      this.breaker.recordFailure();
      return {
        success: false,
        error: err instanceof Error ? err.message : String(err)
      };
    }
  }

  public async getAgentStatus(id: string): Promise<FirecrawlAgentStatusResponse> {
    if (!id) {
      return {
        success: false,
        error: 'Agent job ID is required'
      };
    }

    if (!this.apiKey) {
      return {
        success: false,
        error: 'FIRECRAWL_API_KEY is not configured'
      };
    }

    try {
      const response = await fetch(`${this.baseUrl}/agent/${encodeURIComponent(id)}`, {
        headers: {
          'Authorization': `Bearer ${this.apiKey}`
        }
      });

      const json = await response.json().catch(() => null);
      if (!response.ok) {
        return {
          success: false,
          error: json?.error || `HTTP ${response.status}: ${response.statusText}`
        };
      }

      const parsed = FirecrawlAgentStatusResponseSchema.safeParse(json);
      if (!parsed.success) {
        return {
          success: false,
          error: 'Failed to validate agent status schema: ' + parsed.error.message
        };
      }

      return parsed.data;
    } catch (err: unknown) {
      return {
        success: false,
        error: err instanceof Error ? err.message : String(err)
      };
    }
  }

  public async getCreditUsage(): Promise<FirecrawlCreditUsageResponse> {
    if (!this.apiKey) {
      return {
        success: false,
        error: 'FIRECRAWL_API_KEY is not configured'
      };
    }

    try {
      const response = await fetch('https://api.firecrawl.dev/v1/team/credit-usage', {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${this.apiKey}`
        }
      });

      const json = await response.json().catch(() => null);
      if (!response.ok) {
        return {
          success: false,
          error: json?.error || `HTTP ${response.status}: ${response.statusText}`
        };
      }

      const parsed = FirecrawlCreditUsageResponseSchema.safeParse(json);
      if (!parsed.success) {
        return {
          success: false,
          error: 'Failed to validate credit usage schema: ' + parsed.error.message
        };
      }

      return parsed.data;
    } catch (err: unknown) {
      return {
        success: false,
        error: err instanceof Error ? err.message : String(err)
      };
    }
  }
}

