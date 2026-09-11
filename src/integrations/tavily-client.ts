import { z } from 'zod';

/**
 * Contratos Estritos Zod para Tavily Search API & MCP Bridge
 */

export const TavilySearchDepthEnum = z.enum(['basic', 'advanced']);

export const TavilySearchOptionsSchema = z.object({
  query: z.string().min(1, 'A query de busca Tavily não pode estar vazia'),
  search_depth: TavilySearchDepthEnum.optional().default('basic'),
  max_results: z.number().int().min(1).max(20).optional().default(5),
  include_answer: z.boolean().optional().default(false),
  include_raw_content: z.boolean().optional().default(false),
  include_images: z.boolean().optional().default(false),
  include_domains: z.array(z.string()).optional(),
  exclude_domains: z.array(z.string()).optional(),
  timeout: z.number().int().min(1000).max(60000).optional().default(30000)
});

export type TavilySearchOptions = z.infer<typeof TavilySearchOptionsSchema>;

export const TavilySearchResultItemSchema = z.object({
  title: z.string().optional().nullable(),
  url: z.string().url(),
  content: z.string().optional().nullable(),
  score: z.number().optional().nullable(),
  raw_content: z.string().optional().nullable()
}).passthrough();

export const TavilySearchResponseSchema = z.object({
  query: z.string().optional().nullable(),
  results: z.array(TavilySearchResultItemSchema),
  answer: z.string().optional().nullable(),
  images: z.array(z.any()).optional().nullable(),
  response_time: z.number().optional().nullable()
}).passthrough();

export type TavilySearchResponse = z.infer<typeof TavilySearchResponseSchema>;

export const TavilyExtractOptionsSchema = z.object({
  urls: z.array(z.string().url('Cada item deve ser uma URL válida')).min(1, 'Pelo menos uma URL deve ser fornecida'),
  include_images: z.boolean().optional().default(false),
  timeout: z.number().int().min(1000).max(60000).optional().default(30000)
});

export type TavilyExtractOptions = z.infer<typeof TavilyExtractOptionsSchema>;

export const TavilyExtractItemSchema = z.object({
  url: z.string().url(),
  raw_content: z.string().optional().nullable()
}).passthrough();

export const TavilyExtractResponseSchema = z.object({
  results: z.array(TavilyExtractItemSchema),
  failed_results: z.array(z.any()).optional().nullable(),
  response_time: z.number().optional().nullable()
}).passthrough();

export type TavilyExtractResponse = z.infer<typeof TavilyExtractResponseSchema>;

/**
 * Circuit Breaker para chamadas de rede resilientes do Tavily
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
 * TavilyClient — Cliente canônico com resiliência, validação de schema e fail-closed
 */
export class TavilyClient {
  private readonly apiKey: string;
  private readonly baseUrl: string;
  private readonly breaker: CircuitBreaker;

  constructor(options?: { apiKey?: string; baseUrl?: string; failureThreshold?: number }) {
    this.apiKey = options?.apiKey !== undefined ? options.apiKey : (process.env.TAVILY_API_KEY || '');
    this.baseUrl = options?.baseUrl || 'https://api.tavily.com';
    this.breaker = new CircuitBreaker(options?.failureThreshold ?? 3);
  }

  public getCircuitBreakerState(): string {
    return this.breaker.getState();
  }

  public async search(rawOptions: unknown): Promise<{ success: boolean; data?: TavilySearchResponse; error?: string; code?: string }> {
    const validated = TavilySearchOptionsSchema.safeParse(rawOptions);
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
        error: 'TAVILY_API_KEY is not configured',
        code: 'AUTH_MISSING'
      };
    }

    if (!this.breaker.canExecute()) {
      return {
        success: false,
        error: 'Circuit breaker is OPEN. Tavily API requests temporarily suspended.',
        code: 'CIRCUIT_BREAKER_OPEN'
      };
    }

    const { query, search_depth, max_results, include_answer, include_raw_content, include_images, include_domains, exclude_domains, timeout } = validated.data;
    const bodyPayload: Record<string, unknown> = {
      api_key: this.apiKey,
      query,
      search_depth,
      max_results,
      include_answer,
      include_raw_content,
      include_images
    };
    if (include_domains) bodyPayload.include_domains = include_domains;
    if (exclude_domains) bodyPayload.exclude_domains = exclude_domains;

    let lastError: Error | null = null;
    const maxAttempts = 3;

    for (let attempt = 1; attempt <= maxAttempts; attempt++) {
      try {
        const controller = new AbortController();
        const timer = setTimeout(() => controller.abort(), timeout);

        const response = await fetch(`${this.baseUrl}/search`, {
          method: 'POST',
          headers: {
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
          return {
            success: false,
            error: json?.detail?.error || json?.error || `HTTP ${response.status}: ${response.statusText}`,
            code: `HTTP_${response.status}`
          };
        }

        const parsed = TavilySearchResponseSchema.safeParse(json);
        if (!parsed.success) {
          return {
            success: false,
            error: 'Failed to validate Tavily search response schema: ' + parsed.error.message,
            code: 'SCHEMA_MISMATCH'
          };
        }

        this.breaker.recordSuccess();
        return {
          success: true,
          data: parsed.data
        };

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

  public async extract(rawOptions: unknown): Promise<{ success: boolean; data?: TavilyExtractResponse; error?: string; code?: string }> {
    const validated = TavilyExtractOptionsSchema.safeParse(rawOptions);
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
        error: 'TAVILY_API_KEY is not configured',
        code: 'AUTH_MISSING'
      };
    }

    if (!this.breaker.canExecute()) {
      return {
        success: false,
        error: 'Circuit breaker is OPEN. Tavily API requests temporarily suspended.',
        code: 'CIRCUIT_BREAKER_OPEN'
      };
    }

    const { urls, include_images, timeout } = validated.data;
    const bodyPayload = {
      api_key: this.apiKey,
      urls,
      include_images
    };

    try {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), timeout);

      const response = await fetch(`${this.baseUrl}/extract`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(bodyPayload),
        signal: controller.signal
      });

      clearTimeout(timer);

      const json = await response.json().catch(() => null);
      if (!response.ok) {
        return {
          success: false,
          error: json?.detail?.error || json?.error || `HTTP ${response.status}: ${response.statusText}`,
          code: `HTTP_${response.status}`
        };
      }

      const parsed = TavilyExtractResponseSchema.safeParse(json);
      if (!parsed.success) {
        return {
          success: false,
          error: 'Failed to validate Tavily extract response schema: ' + parsed.error.message,
          code: 'SCHEMA_MISMATCH'
        };
      }

      this.breaker.recordSuccess();
      return {
        success: true,
        data: parsed.data
      };
    } catch (err: unknown) {
      this.breaker.recordFailure();
      return {
        success: false,
        error: err instanceof Error ? err.message : String(err),
        code: 'NETWORK_FAILURE'
      };
    }
  }
}
