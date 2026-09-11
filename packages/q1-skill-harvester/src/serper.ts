import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';

export interface SerperQueryOptions {
  q: string;
  gl?: string;
  hl?: string;
  num?: number;
  page?: number;
  tbs?: string;
  autocorrect?: boolean;
}

export interface SerperOrganicResult {
  title: string;
  link: string;
  snippet: string;
  position: number;
}

export interface SerperResponse {
  searchParameters?: Record<string, unknown>;
  organic?: SerperOrganicResult[];
  credits?: number;
}

export class SerperClient {
  private apiKey: string;
  private cacheDir: string;
  private creditsUsed = 0;
  private budget: number;

  constructor(options: { apiKey: string; cacheDir?: string; budget?: number }) {
    this.apiKey = options.apiKey;
    this.cacheDir = options.cacheDir ?? path.resolve(process.cwd(), 'cache/serper');
    this.budget = options.budget ?? 100;
    fs.mkdirSync(this.cacheDir, { recursive: true });
  }

  getCreditsUsed(): number {
    return this.creditsUsed;
  }

  hasRemainingBudget(): boolean {
    return this.creditsUsed < this.budget;
  }

  private hashPayload(payload: unknown): string {
    return crypto.createHash('sha256').update(JSON.stringify(payload)).digest('hex');
  }

  async searchBatch(queries: SerperQueryOptions[]): Promise<SerperResponse[]> {
    if (!this.hasRemainingBudget()) {
      return [];
    }

    const payload = queries.map((q) => ({
      q: q.q,
      gl: q.gl ?? 'us',
      hl: q.hl ?? 'en',
      num: Math.min(20, Math.max(1, q.num ?? 20)),
      page: Math.min(5, Math.max(1, q.page ?? 1)),
      tbs: q.tbs ?? 'qdr:y',
      autocorrect: q.autocorrect ?? true,
    }));

    const hash = this.hashPayload(payload);
    const cacheFile = path.join(this.cacheDir, `${hash}.json`);

    if (fs.existsSync(cacheFile)) {
      try {
        const cached: unknown = JSON.parse(fs.readFileSync(cacheFile, 'utf8'));
        if (Array.isArray(cached)) {
          return cached as SerperResponse[];
        }
        if (cached && typeof cached === 'object') {
          return [cached as SerperResponse];
        }
      } catch {
        // cache corrupt, proceed with network
      }
    }

    // Cost is roughly 1 credit per query in batch
    const cost = payload.length;
    if (this.creditsUsed + cost > this.budget) {
      return [];
    }

    const res = await fetch('https://google.serper.dev/search', {
      method: 'POST',
      headers: {
        'X-API-KEY': this.apiKey,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payload),
    });

    if (!res.ok) {
      const errText = await res.text();
      throw new Error(`Serper API HTTP ${res.status}: ${errText}`);
    }

    const data: unknown = await res.json();
    this.creditsUsed += cost;

    fs.writeFileSync(cacheFile, JSON.stringify(data, null, 2), 'utf8');

    if (Array.isArray(data)) {
      return data as SerperResponse[];
    }
    if (data && typeof data === 'object') {
      return [data as SerperResponse];
    }
    return [];
  }

  static generateQueryMatrix(): string[] {
    const intentions = [
      'agent skills',
      'claude skills',
      'SKILL.md',
      'skill library',
      'skills marketplace',
      'production agent skills',
      'validated skills',
      'skills benchmark',
    ];
    const domains = [
      'engenharia',
      'dados',
      'seguranca',
      'juridico compliance',
      'growth',
      'RevOps',
      'QA',
      'DevOps',
      'gestao de projeto',
      'orquestracao multiagente',
      'prompt engineering',
    ];
    const operators = [
      'site:github.com',
      'site:gitlab.com',
      'site:huggingface.co',
      'filetype:md',
    ];

    const matrix: string[] = [];
    for (const i of intentions) {
      for (const d of domains.slice(0, 4)) {
        for (const op of operators.slice(0, 2)) {
          matrix.push(`${i} ${d} ${op}`.trim());
        }
      }
    }
    return matrix;
  }
}
