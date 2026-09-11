import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';

export interface SearchCandidate {
  title: string;
  url: string;
  snippet: string;
  sourceApi: 'serper_primary' | 'serper_secondary' | 'tavily' | 'crawlforge' | 'firecrawl';
}

export interface MultiSearchConfig {
  serperApiKey?: string;
  serperApiKey2?: string;
  tavilyApiKey?: string;
  crawlforgeApiKey?: string;
  firecrawlApiKey?: string;
  cacheDir?: string;
  budget?: number;
}

interface SerperOrganicItem {
  title?: string;
  link?: string;
  snippet?: string;
}

interface SerperSearchItem {
  organic?: SerperOrganicItem[];
}

interface TavilyResultItem {
  title?: string;
  url?: string;
  content?: string;
}

interface TavilySearchResponse {
  results?: TavilyResultItem[];
}

interface CrawlforgeResultItem {
  title?: string;
  url?: string;
  link?: string;
  snippet?: string;
}

interface CrawlforgeSearchResponse {
  results?: CrawlforgeResultItem[];
}

interface FirecrawlResultItem {
  title?: string;
  url?: string;
  description?: string;
  markdown?: string;
}

interface FirecrawlSearchResponse {
  data?: FirecrawlResultItem[];
}

export class MultiSearchEngine {
  private config: MultiSearchConfig;
  private cacheDir: string;
  private queriesCount = 0;

  constructor(config: MultiSearchConfig) {
    this.config = config;
    this.cacheDir = config.cacheDir ?? path.resolve(process.cwd(), 'cache/multi-search');
    fs.mkdirSync(this.cacheDir, { recursive: true });
  }

  private hashQuery(api: string, query: string): string {
    return crypto.createHash('sha256').update(`${api}:${query}`).digest('hex');
  }

  getQueriesCount(): number {
    return this.queriesCount;
  }

  // 1. Serper Search with automatic Key 1 -> Key 2 Failover
  async searchSerper(query: string, num = 10): Promise<SearchCandidate[]> {
    const keys = [this.config.serperApiKey, this.config.serperApiKey2].filter(Boolean) as string[];
    if (keys.length === 0) return [];

    const hash = this.hashQuery('serper', query);
    const cacheFile = path.join(this.cacheDir, `serper_${hash}.json`);
    if (fs.existsSync(cacheFile)) {
      try {
        return JSON.parse(fs.readFileSync(cacheFile, 'utf8')) as SearchCandidate[];
      } catch {
        // cache corrupt
      }
    }

    for (let i = 0; i < keys.length; i++) {
      const apiKey = keys[i];
      const sourceApi = i === 0 ? ('serper_primary' as const) : ('serper_secondary' as const);

      try {
        const res = await fetch('https://google.serper.dev/search', {
          method: 'POST',
          headers: {
            'X-API-KEY': apiKey,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify([{ q: query, num, tbs: 'qdr:y' }]),
        });

        if (!res.ok) continue;

        const data: unknown = await res.json();
        const batch: SerperSearchItem = Array.isArray(data) ? (data[0] as SerperSearchItem) : (data as SerperSearchItem);
        const items: SearchCandidate[] = (batch?.organic ?? []).map((o) => ({
          title: o.title || '',
          url: o.link || '',
          snippet: o.snippet || '',
          sourceApi,
        }));

        this.queriesCount++;
        fs.writeFileSync(cacheFile, JSON.stringify(items, null, 2), 'utf8');
        return items;
      } catch {
        // try next key
      }
    }

    return [];
  }

  // 2. Tavily Search
  async searchTavily(query: string, maxResults = 10): Promise<SearchCandidate[]> {
    if (!this.config.tavilyApiKey) return [];

    const hash = this.hashQuery('tavily', query);
    const cacheFile = path.join(this.cacheDir, `tavily_${hash}.json`);
    if (fs.existsSync(cacheFile)) {
      try {
        return JSON.parse(fs.readFileSync(cacheFile, 'utf8')) as SearchCandidate[];
      } catch {
        // ignore
      }
    }

    try {
      const res = await fetch('https://api.tavily.com/search', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          api_key: this.config.tavilyApiKey,
          query,
          search_depth: 'basic',
          max_results: maxResults,
        }),
      });

      if (!res.ok) return [];

      const data = (await res.json()) as TavilySearchResponse;
      const items: SearchCandidate[] = (data.results ?? []).map((r) => ({
        title: r.title || '',
        url: r.url || '',
        snippet: r.content || '',
        sourceApi: 'tavily' as const,
      }));

      this.queriesCount++;
      fs.writeFileSync(cacheFile, JSON.stringify(items, null, 2), 'utf8');
      return items;
    } catch {
      return [];
    }
  }

  // 3. CrawlForge Search / Extraction
  async searchCrawlforge(query: string): Promise<SearchCandidate[]> {
    if (!this.config.crawlforgeApiKey) return [];

    const hash = this.hashQuery('crawlforge', query);
    const cacheFile = path.join(this.cacheDir, `crawlforge_${hash}.json`);
    if (fs.existsSync(cacheFile)) {
      try {
        return JSON.parse(fs.readFileSync(cacheFile, 'utf8')) as SearchCandidate[];
      } catch {
        // ignore
      }
    }

    try {
      const res = await fetch('https://crawlforge.dev/api/v1/tools/search_web', {
        method: 'POST',
        headers: {
          'X-API-Key': this.config.crawlforgeApiKey,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ query, limit: 10 }),
      });

      if (!res.ok) return [];

      const data = (await res.json()) as CrawlforgeSearchResponse;
      const results = Array.isArray(data.results) ? data.results : [];
      const items: SearchCandidate[] = results.map((r) => ({
        title: r.title || '',
        url: r.link || r.url || '',
        snippet: r.snippet || '',
        sourceApi: 'crawlforge' as const,
      }));

      this.queriesCount++;
      fs.writeFileSync(cacheFile, JSON.stringify(items, null, 2), 'utf8');
      return items;
    } catch {
      return [];
    }
  }

  // 4. Firecrawl Search
  async searchFirecrawl(query: string): Promise<SearchCandidate[]> {
    if (!this.config.firecrawlApiKey) return [];

    const hash = this.hashQuery('firecrawl', query);
    const cacheFile = path.join(this.cacheDir, `firecrawl_${hash}.json`);
    if (fs.existsSync(cacheFile)) {
      try {
        return JSON.parse(fs.readFileSync(cacheFile, 'utf8')) as SearchCandidate[];
      } catch {
        // ignore
      }
    }

    try {
      const res = await fetch('https://api.firecrawl.dev/v1/search', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${this.config.firecrawlApiKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ query, limit: 10 }),
      });

      if (!res.ok) return [];

      const data = (await res.json()) as FirecrawlSearchResponse;
      const results = Array.isArray(data.data) ? data.data : [];
      const items: SearchCandidate[] = results.map((r) => ({
        title: r.title || '',
        url: r.url || '',
        snippet: r.description || r.markdown?.slice(0, 200) || '',
        sourceApi: 'firecrawl' as const,
      }));

      this.queriesCount++;
      fs.writeFileSync(cacheFile, JSON.stringify(items, null, 2), 'utf8');
      return items;
    } catch {
      return [];
    }
  }

  // 1.1 Serper Batch Search (Ultra High-Throughput)
  async searchSerperBatch(queries: string[], num = 20): Promise<SearchCandidate[]> {
    const keys = [this.config.serperApiKey, this.config.serperApiKey2].filter(Boolean) as string[];
    if (keys.length === 0 || queries.length === 0) return [];

    const payload = queries.map((q) => ({ q, num, tbs: 'qdr:y' }));

    for (let i = 0; i < keys.length; i++) {
      const apiKey = keys[i];
      const sourceApi = i === 0 ? ('serper_primary' as const) : ('serper_secondary' as const);

      try {
        const res = await fetch('https://google.serper.dev/search', {
          method: 'POST',
          headers: {
            'X-API-KEY': apiKey,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(payload),
        });

        if (!res.ok) continue;

        const data: unknown = await res.json();
        const batches: SerperSearchItem[] = Array.isArray(data)
          ? (data as SerperSearchItem[])
          : [data as SerperSearchItem];

        const allItems: SearchCandidate[] = [];
        for (const b of batches) {
          for (const o of b?.organic ?? []) {
            if (o.link) {
              allItems.push({
                title: o.title || '',
                url: o.link,
                snippet: o.snippet || '',
                sourceApi,
              });
            }
          }
        }

        this.queriesCount += queries.length;
        return allItems;
      } catch {
        // try next key
      }
    }

    return [];
  }

  // Unified Multi-API Discovery
  async discoverAll(queries: string[]): Promise<SearchCandidate[]> {
    const allResults: SearchCandidate[] = [];
    const seenUrls = new Set<string>();

    // 1. Execute Serper Batch for all queries simultaneously in single call
    const serperBatchPromise = this.searchSerperBatch(queries, 20);

    // 2. Parallel queries across Tavily, CrawlForge and Firecrawl
    const otherPromises: Array<Promise<SearchCandidate[]>> = [];
    for (const q of queries) {
      otherPromises.push(this.searchTavily(q, 10));
      otherPromises.push(this.searchCrawlforge(q));
      otherPromises.push(this.searchFirecrawl(q));
    }

    const [serperResults, ...othersResults] = await Promise.all([
      serperBatchPromise,
      ...otherPromises.map((p) => p.catch(() => [] as SearchCandidate[])),
    ]);

    for (const item of serperResults) {
      if (item.url && !seenUrls.has(item.url)) {
        seenUrls.add(item.url);
        allResults.push(item);
      }
    }

    for (const batch of othersResults) {
      for (const item of batch) {
        if (item.url && !seenUrls.has(item.url)) {
          seenUrls.add(item.url);
          allResults.push(item);
        }
      }
    }

    return allResults;
  }
}
