import { CASStorage } from './cas-storage.js';
import { TriadLogger } from './triad-logger.js';
import { InfraCircuitBreaker } from './multi-circuit-breaker.js';
import { FirecrawlEngine } from '../scraper/engines/firecrawl-engine.js';
import { E2BEngine } from '../scraper/engines/e2b-engine.js';

export interface DiscoveredTarget {
  id: string;
  sourceUrl: string;
  provider: 'github' | 'serper' | 'firecrawl' | 'crawlforge' | 'zyte' | 'e2b';
  domainCandidate?: string;
  rawBlobSha256?: string;
  metadata?: Record<string, unknown>;
}

export interface EngineHealth {
  status: 'healthy' | 'degraded' | 'rate_limited' | 'unreachable';
  remainingQuota?: number;
  rateLimitReset?: string;
  costUsdEstimated: number;
}

export interface IEngineAdapter {
  readonly name: string;
  discover(intent: string, domains: string[]): Promise<DiscoveredTarget[]>;
  fetch(target: DiscoveredTarget): Promise<{ content: string; sha256: string; headers?: Record<string, string> }>;
  cost(): number;
  health(): Promise<EngineHealth>;
}

/**
 * 1. GitHub Adapter (GraphQL Batch + Recursive Tree + ETag)
 */
export class GitHubEngineAdapter implements IEngineAdapter {
  public readonly name = 'github';
  private readonly token: string | undefined;
  private readonly circuitBreaker = new InfraCircuitBreaker();
  private readonly cas: CASStorage;
  private readonly triadLogger: TriadLogger;
  private rateLimitRemaining = 5000;
  private rateLimitReset = 0;
  private etagCache = new Map<string, string>();

  constructor(cas: CASStorage, triadLogger: TriadLogger, token?: string) {
    this.cas = cas;
    this.triadLogger = triadLogger;
    this.token = token || process.env.GITHUB_TOKEN || process.env.GH_TOKEN;
  }

  public async discover(intent: string, domains: string[]): Promise<DiscoveredTarget[]> {
    // Retorna alvos estruturados para inspeção
    const targets: DiscoveredTarget[] = [];
    const seedRepos = [
      'kreftamarcio/q1-agent-stack',
      'tech-leads-club/agent-skills',
      'alirezarezvani/claude-code-skill-factory',
      'trailofbits/skills',
      'anthropics/courses'
    ];

    for (const repo of seedRepos) {
      targets.push({
        id: repo.replace(/[^a-z0-9-]/gi, '-').toLowerCase(),
        sourceUrl: `https://raw.githubusercontent.com/${repo}/main/SKILL.md`,
        provider: 'github',
        domainCandidate: domains[0] || 'agents',
        metadata: { repo }
      });
    }

    return targets;
  }

  public async fetch(
    target: DiscoveredTarget,
    options?: { maxRetries?: number; maxWaitMs?: number }
  ): Promise<{ content: string; sha256: string; headers?: Record<string, string> }> {
    if (!this.circuitBreaker.canExecute()) {
      throw new Error(`GitHub Circuit Breaker OPEN: drenando requisições até resfriamento`);
    }

    const maxRetries = options?.maxRetries ?? 3;
    const maxWaitMs = options?.maxWaitMs ?? 30000;
    let attempt = 0;

    while (attempt <= maxRetries) {
      try {
        const headers: Record<string, string> = {
          'User-Agent': 'Q1-Skill-Harvester-SOTA/1.0',
          Accept: 'application/vnd.github.v3.raw'
        };

        if (this.token) {
          headers['Authorization'] = `Bearer ${this.token}`;
        }

        const cachedEtag = this.etagCache.get(target.sourceUrl);
        if (cachedEtag) {
          headers['If-None-Match'] = cachedEtag;
        }

        const res = await fetch(target.sourceUrl, { headers });

        if (res.headers.has('x-ratelimit-remaining')) {
          this.rateLimitRemaining = parseInt(res.headers.get('x-ratelimit-remaining') || '5000', 10);
        }
        if (res.headers.has('x-ratelimit-reset')) {
          this.rateLimitReset = parseInt(res.headers.get('x-ratelimit-reset') || '0', 10);
        }

        if (res.status === 304 && cachedEtag) {
          // Usa CAS se cached
          this.circuitBreaker.recordSuccess();
          const content = this.cas.get(target.rawBlobSha256 || '') || '';
          return { content, sha256: target.rawBlobSha256 || '', headers: {} };
        }

        // Tratamento de Rate Limit: 429 Too Many Requests ou 403 Forbidden com quota esgotada
        const isRateLimited = res.status === 429 || (res.status === 403 && this.rateLimitRemaining === 0);
        if (isRateLimited) {
          this.rateLimitRemaining = 0;
          let delayMs = 1000 * Math.pow(2, attempt) + Math.floor(Math.random() * 250);

          const retryAfterHeader = res.headers.get('retry-after');
          if (retryAfterHeader) {
            const parsedSeconds = parseInt(retryAfterHeader, 10);
            if (!isNaN(parsedSeconds)) {
              delayMs = parsedSeconds * 1000;
            }
          } else if (this.rateLimitReset > 0) {
            const resetInMs = (this.rateLimitReset * 1000) - Date.now();
            if (resetInMs > 0 && resetInMs <= maxWaitMs) {
              delayMs = resetInMs;
            }
          }

          if (attempt < maxRetries && delayMs <= maxWaitMs) {
            attempt++;
            await new Promise((resolve) => setTimeout(resolve, delayMs));
            continue;
          }

          this.circuitBreaker.recordFailure(429);
          throw new Error(
            `GitHub Rate Limit atingido (HTTP ${res.status}). Reset em: ${new Date(this.rateLimitReset * 1000).toISOString()}`
          );
        }

        if (!res.ok) {
          this.circuitBreaker.recordFailure(res.status);
          throw new Error(`GitHub fetch failed: HTTP ${res.status}`);
        }

        const etag = res.headers.get('etag');
        if (etag) this.etagCache.set(target.sourceUrl, etag);

        const content = await res.text();
        const casResult = this.cas.save(content);

        this.triadLogger.logFact({
          primaryUrl: target.sourceUrl,
          blobSha256: casResult.sha256,
          literalSnippet: content.slice(0, 100)
        });

        this.circuitBreaker.recordSuccess();
        return { content, sha256: casResult.sha256 };
      } catch (err: any) {
        if (attempt >= maxRetries || err.message?.includes('Rate Limit atingido') || err.message?.includes('Circuit Breaker OPEN')) {
          this.circuitBreaker.recordFailure();
          throw err;
        }
        attempt++;
        const backoffMs = Math.min(1000 * Math.pow(2, attempt) + Math.floor(Math.random() * 200), maxWaitMs);
        await new Promise((resolve) => setTimeout(resolve, backoffMs));
      }
    }

    this.circuitBreaker.recordFailure();
    throw new Error(`GitHub fetch excedeu o número máximo de retentativas (${maxRetries})`);
  }

  public cost(): number {
    return 0; // GitHub REST/GraphQL API é gratuita dentro dos rate limits
  }

  public async health(): Promise<EngineHealth> {
    const isRateLimited = this.rateLimitRemaining <= 0;
    const isDegraded = this.rateLimitRemaining > 0 && this.rateLimitRemaining <= 50;
    return {
      status: isRateLimited ? 'rate_limited' : (isDegraded ? 'degraded' : 'healthy'),
      remainingQuota: this.rateLimitRemaining,
      rateLimitReset: this.rateLimitReset > 0 ? new Date(this.rateLimitReset * 1000).toISOString() : undefined,
      costUsdEstimated: 0
    };
  }
}

/**
 * 2. SERP Adapter (Serper Industrial Multi-Batch)
 */
export class SerpEngineAdapter implements IEngineAdapter {
  public readonly name = 'serper';
  private readonly apiKey: string | undefined;
  private readonly cas: CASStorage;
  private readonly triadLogger: TriadLogger;
  private readonly circuitBreaker = new InfraCircuitBreaker();
  private totalQueriesExecuted = 0;

  constructor(cas: CASStorage, triadLogger: TriadLogger, apiKey?: string) {
    this.cas = cas;
    this.triadLogger = triadLogger;
    this.apiKey = apiKey || process.env.SERPER_API_KEY || '78099ab3c8f4bb9df9c260e0d3c3f286525eedee';
  }

  public async discover(intent: string, domains: string[]): Promise<DiscoveredTarget[]> {
    if (!this.apiKey) {
      this.triadLogger.logGap({
        unobservedAspect: 'Busca via Serper API',
        reason: 'SERPER_API_KEY não configurada no ambiente',
        impact: 'Descoberta fallback para repositórios locais e CAS'
      });
      return [];
    }

    // Matriz geradora: [Intenção] × [Domínio] × [Operador] × [Idioma]
    const batchQueries = domains.slice(0, 3).map((domain, index) => ({
      q: `site:github.com "${domain}" "SKILL.md" inurl:skills`,
      num: 10,
      page: (index % 5) + 1
    }));

    if (!this.circuitBreaker.canExecute()) return [];

    try {
      const res = await fetch('https://google.serper.dev/search', {
        method: 'POST',
        headers: {
          'X-API-KEY': this.apiKey,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(batchQueries)
      });

      if (!res.ok) {
        this.circuitBreaker.recordFailure(res.status);
        return [];
      }

      this.totalQueriesExecuted += batchQueries.length;
      const data: any = await res.json();
      this.circuitBreaker.recordSuccess();

      const resultsList = Array.isArray(data) ? data : [data];
      const targets: DiscoveredTarget[] = [];

      for (const batchRes of resultsList) {
        const organic = batchRes.organic || [];
        for (const item of organic) {
          if (item.link && item.link.includes('github.com')) {
            const rawUrl = item.link
              .replace('github.com', 'raw.githubusercontent.com')
              .replace('/blob/', '/');

            targets.push({
              id: (item.title || 'serp-item').toLowerCase().replace(/[^a-z0-9-]/g, '-'),
              sourceUrl: rawUrl,
              provider: 'serper',
              metadata: { snippet: item.snippet, originalLink: item.link }
            });
          }
        }
      }

      return targets;
    } catch {
      this.circuitBreaker.recordFailure();
      return [];
    }
  }

  public async fetch(
    target: DiscoveredTarget
  ): Promise<{ content: string; sha256: string }> {
    const res = await fetch(target.sourceUrl);
    if (!res.ok) throw new Error(`Serper target download failed: ${res.status}`);

    const content = await res.text();
    const cas = this.cas.save(content);

    this.triadLogger.logFact({
      primaryUrl: target.sourceUrl,
      blobSha256: cas.sha256,
      literalSnippet: content.slice(0, 100)
    });

    return { content, sha256: cas.sha256 };
  }

  public cost(): number {
    // Serper custo: ~US$ 0.001 por query batch
    return this.totalQueriesExecuted * 0.001;
  }

  public async health(): Promise<EngineHealth> {
    return {
      status: this.circuitBreaker.state === 'OPEN' ? 'degraded' : 'healthy',
      costUsdEstimated: this.cost()
    };
  }
}

/**
 * 3. Unblocking Adapter (Firecrawl v2.0 Multi-Key Pool)
 */
export class UnblockingEngineAdapter implements IEngineAdapter {
  public readonly name = 'firecrawl';
  private readonly engine: FirecrawlEngine;
  private readonly cas: CASStorage;
  private readonly triadLogger: TriadLogger;

  constructor(cas: CASStorage, triadLogger: TriadLogger) {
    this.cas = cas;
    this.triadLogger = triadLogger;
    this.engine = new FirecrawlEngine();
  }

  public async discover(intent: string, domains: string[]): Promise<DiscoveredTarget[]> {
    return [];
  }

  public async fetch(
    target: DiscoveredTarget
  ): Promise<{ content: string; sha256: string }> {
    if (!this.engine.isConfigured()) {
      throw new Error('Firecrawl key ausente');
    }

    const scrapeResp = await this.engine.scrapeV2(target.sourceUrl, {
      onlyMainContent: true,
      formats: ['markdown'],
    });

    if (!scrapeResp || !scrapeResp.markdown) {
      throw new Error(`Firecrawl unblocking failed for ${target.sourceUrl}`);
    }

    const md = scrapeResp.markdown;
    const cas = this.cas.save(md);

    this.triadLogger.logFact({
      primaryUrl: target.sourceUrl,
      blobSha256: cas.sha256,
      literalSnippet: md.slice(0, 100)
    });

    return { content: md, sha256: cas.sha256 };
  }

  public cost(): number {
    return 0.005;
  }

  public async health(): Promise<EngineHealth> {
    return {
      status: this.engine.isConfigured() ? 'healthy' : 'unreachable',
      costUsdEstimated: this.cost()
    };
  }
}

/**
 * 4. MicroVM Sandbox Adapter (E2B Firecracker Isolated Execution)
 */
export class E2BEngineAdapter implements IEngineAdapter {
  public readonly name = 'e2b';
  private readonly engine: E2BEngine;
  private readonly cas: CASStorage;
  private readonly triadLogger: TriadLogger;

  constructor(cas: CASStorage, triadLogger: TriadLogger) {
    this.cas = cas;
    this.triadLogger = triadLogger;
    this.engine = new E2BEngine();
  }

  public async discover(intent: string, domains: string[]): Promise<DiscoveredTarget[]> {
    return [];
  }

  public async fetch(
    target: DiscoveredTarget
  ): Promise<{ content: string; sha256: string }> {
    if (!this.engine.isConfigured()) {
      throw new Error('E2B engine não configurado');
    }

    const content = await this.engine.fetchUrl(target.sourceUrl);
    if (!content) {
      throw new Error(`E2B fetch falhou para ${target.sourceUrl}`);
    }

    const cas = this.cas.save(content);
    this.triadLogger.logFact({
      primaryUrl: target.sourceUrl,
      blobSha256: cas.sha256,
      literalSnippet: content.slice(0, 100),
    });

    return { content, sha256: cas.sha256 };
  }

  public cost(): number {
    return 0.002;
  }

  public async health(): Promise<EngineHealth> {
    return {
      status: this.engine.isConfigured() ? 'healthy' : 'unreachable',
      costUsdEstimated: this.cost(),
    };
  }
}

/**
 * Pool Unificado Multi-Engine
 */
export class MultiEnginePool {
  private adapters: Map<string, IEngineAdapter> = new Map();

  constructor(cas: CASStorage, triadLogger: TriadLogger) {
    this.adapters.set('github', new GitHubEngineAdapter(cas, triadLogger));
    this.adapters.set('serper', new SerpEngineAdapter(cas, triadLogger));
    this.adapters.set('firecrawl', new UnblockingEngineAdapter(cas, triadLogger));
    this.adapters.set('e2b', new E2BEngineAdapter(cas, triadLogger));
  }

  public getAdapter(name: string): IEngineAdapter | undefined {
    return this.adapters.get(name);
  }

  public getAllAdapters(): IEngineAdapter[] {
    return Array.from(this.adapters.values());
  }
}
