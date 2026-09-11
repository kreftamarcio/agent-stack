import { DatabaseSync } from 'node:sqlite';
import path from 'node:path';
import fs from 'node:fs';

export interface FrontierItem {
  url_or_ref: string;
  host: string;
  kind: string;
  priority: number;
  state: 'pending' | 'processing' | 'completed' | 'failed' | 'skipped';
  attempts: number;
  etag?: string | null;
  last_seen: string;
  discovered_from?: string | null;
}

export function normalizeUrl(rawUrl: string): string {
  try {
    const u = new URL(rawUrl);
    u.hash = '';
    const params = new URLSearchParams(u.search);
    const utmKeys = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_term', 'utm_content', 'ref'];
    for (const k of utmKeys) params.delete(k);
    u.search = params.toString();
    // Decodificar path normalizado
    u.pathname = decodeURI(u.pathname);
    return u.toString().toLowerCase();
  } catch {
    return rawUrl.trim().toLowerCase();
  }
}

export class HostRateLimiter {
  private lastRequestTime = new Map<string, number>();
  private crawlDelays = new Map<string, number>(); // milliseconds
  private tokenBucket = new Map<string, { tokens: number; lastRefill: number }>();
  private maxTokensPerHost: number;
  private refillRatePerSecond: number;

  constructor(maxTokensPerHost = 10, refillRatePerSecond = 2) {
    this.maxTokensPerHost = maxTokensPerHost;
    this.refillRatePerSecond = refillRatePerSecond;
  }

  setCrawlDelay(host: string, seconds: number) {
    this.crawlDelays.set(host.toLowerCase(), seconds * 1000);
  }

  async acquire(host: string): Promise<void> {
    const key = host.toLowerCase();
    const now = Date.now();

    // 1. Respect Crawl-delay
    const delay = this.crawlDelays.get(key) ?? 100;
    const lastTime = this.lastRequestTime.get(key) ?? 0;
    const elapsed = now - lastTime;
    if (elapsed < delay) {
      await new Promise((r) => setTimeout(r, delay - elapsed));
    }

    // 2. Token bucket
    let bucket = this.tokenBucket.get(key);
    if (!bucket) {
      bucket = { tokens: this.maxTokensPerHost, lastRefill: Date.now() };
      this.tokenBucket.set(key, bucket);
    } else {
      const timeSinceRefill = (Date.now() - bucket.lastRefill) / 1000;
      bucket.tokens = Math.min(this.maxTokensPerHost, bucket.tokens + timeSinceRefill * this.refillRatePerSecond);
      bucket.lastRefill = Date.now();
    }

    if (bucket.tokens < 1) {
      const waitMs = Math.ceil(((1 - bucket.tokens) / this.refillRatePerSecond) * 1000);
      await new Promise((r) => setTimeout(r, waitMs));
      bucket.tokens = 1;
      bucket.lastRefill = Date.now();
    }

    bucket.tokens -= 1;
    this.lastRequestTime.set(key, Date.now());
  }
}

export class PersistentFrontier {
  private db: DatabaseSync;

  constructor(dbPath: string) {
    const dir = path.dirname(dbPath);
    if (dir && dir !== '.') {
      fs.mkdirSync(dir, { recursive: true });
    }
    this.db = new DatabaseSync(dbPath);
    this.init();
  }

  private init() {
    // Ativa WAL mode
    this.db.exec('PRAGMA journal_mode = WAL;');
    this.db.exec(`
      CREATE TABLE IF NOT EXISTS frontier (
        url_or_ref TEXT PRIMARY KEY,
        host TEXT NOT NULL,
        kind TEXT NOT NULL,
        priority INTEGER NOT NULL DEFAULT 0,
        state TEXT NOT NULL DEFAULT 'pending',
        attempts INTEGER NOT NULL DEFAULT 0,
        etag TEXT,
        last_seen TEXT NOT NULL,
        discovered_from TEXT
      );
      CREATE INDEX IF NOT EXISTS idx_frontier_host_state ON frontier(host, state, priority DESC);
    `);
  }

  close() {
    this.db.close();
  }

  enqueue(item: Omit<FrontierItem, 'last_seen' | 'attempts' | 'state'> & { state?: FrontierItem['state'] }): boolean {
    const canonical = normalizeUrl(item.url_or_ref);
    const now = new Date().toISOString();
    const state = item.state ?? 'pending';

    const stmt = this.db.prepare(`
      INSERT INTO frontier (url_or_ref, host, kind, priority, state, attempts, etag, last_seen, discovered_from)
      VALUES (?, ?, ?, ?, ?, 0, ?, ?, ?)
      ON CONFLICT(url_or_ref) DO UPDATE SET
        last_seen = excluded.last_seen,
        priority = MAX(frontier.priority, excluded.priority)
    `);

    try {
      stmt.run(canonical, item.host.toLowerCase(), item.kind, item.priority, state, item.etag ?? null, now, item.discovered_from ?? null);
      return true;
    } catch {
      return false;
    }
  }

  next(host?: string): FrontierItem | null {
    let stmt;
    if (host) {
      stmt = this.db.prepare(`
        SELECT * FROM frontier
        WHERE state = 'pending' AND host = ?
        ORDER BY priority DESC, attempts ASC
        LIMIT 1
      `);
    } else {
      stmt = this.db.prepare(`
        SELECT * FROM frontier
        WHERE state = 'pending'
        ORDER BY priority DESC, attempts ASC
        LIMIT 1
      `);
    }

    const row = host ? stmt.get(host.toLowerCase()) : stmt.get();
    if (!row) return null;
    return row as unknown as FrontierItem;
  }

  claimBatch(limit = 4, host?: string): FrontierItem[] {
    this.db.exec('BEGIN IMMEDIATE;');
    try {
      let rows: Array<Record<string, unknown>>;
      if (host) {
        const stmt = this.db.prepare(`
          SELECT * FROM frontier
          WHERE state = 'pending' AND host = ?
          ORDER BY priority DESC, attempts ASC
          LIMIT ?
        `);
        rows = stmt.all(host.toLowerCase(), limit) as Array<Record<string, unknown>>;
      } else {
        const stmt = this.db.prepare(`
          SELECT * FROM frontier
          WHERE state = 'pending'
          ORDER BY priority DESC, attempts ASC
          LIMIT ?
        `);
        rows = stmt.all(limit) as Array<Record<string, unknown>>;
      }

      if (rows.length > 0) {
        const updateStmt = this.db.prepare(`
          UPDATE frontier SET state = 'processing' WHERE url_or_ref = ?
        `);
        for (const r of rows) {
          updateStmt.run(r.url_or_ref as string);
        }
      }
      this.db.exec('COMMIT;');
      return rows.map((r) => ({ ...(r as unknown as FrontierItem), state: 'processing' as const }));
    } catch (err) {
      this.db.exec('ROLLBACK;');
      throw err;
    }
  }

  updateState(url_or_ref: string, state: FrontierItem['state'], attemptsIncrement = 1, etag?: string): void {
    const canonical = normalizeUrl(url_or_ref);
    const now = new Date().toISOString();
    const stmt = this.db.prepare(`
      UPDATE frontier
      SET state = ?, attempts = attempts + ?, etag = COALESCE(?, etag), last_seen = ?
      WHERE url_or_ref = ?
    `);
    stmt.run(state, attemptsIncrement, etag ?? null, now, canonical);
  }

  countByState(state: FrontierItem['state']): number {
    const stmt = this.db.prepare(`SELECT COUNT(*) as cnt FROM frontier WHERE state = ?`);
    const row = stmt.get(state) as { cnt: number } | undefined;
    return row?.cnt ?? 0;
  }

  hasPending(): boolean {
    return this.countByState('pending') > 0;
  }
}
