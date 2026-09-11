import fs from 'node:fs';
import path from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { HostRateLimiter, normalizeUrl, PersistentFrontier } from '../src/frontier.js';

describe('PersistentFrontier & Rate Limiting (SQLite WAL Invariants)', () => {
  const dbPath = path.resolve(process.cwd(), 'tests/tmp-frontier/frontier.sqlite');

  beforeEach(() => {
    fs.rmSync(path.dirname(dbPath), { recursive: true, force: true });
  });

  afterEach(() => {
    fs.rmSync(path.dirname(dbPath), { recursive: true, force: true });
  });

  it('normaliza URLs removendo UTM, fragmentos e decodificando paths', () => {
    const raw = 'https://GitHub.com/Org/Repo?utm_source=twitter&utm_medium=social#readme';
    const normalized = normalizeUrl(raw);
    expect(normalized).toBe('https://github.com/org/repo');
  });

  it('enfileira itens no SQLite, respeitando prioridade e persistência de estado', () => {
    const frontier = new PersistentFrontier(dbPath);

    frontier.enqueue({
      url_or_ref: 'https://github.com/org/low',
      host: 'github.com',
      kind: 'repo',
      priority: 1,
    });

    frontier.enqueue({
      url_or_ref: 'https://github.com/org/high',
      host: 'github.com',
      kind: 'repo',
      priority: 10,
    });

    expect(frontier.countByState('pending')).toBe(2);

    // O item de maior prioridade deve vir primeiro
    const first = frontier.next();
    expect(first?.url_or_ref).toBe('https://github.com/org/high');

    frontier.updateState(first!.url_or_ref, 'completed');
    expect(frontier.countByState('pending')).toBe(1);
    expect(frontier.countByState('completed')).toBe(1);

    const second = frontier.next();
    expect(second?.url_or_ref).toBe('https://github.com/org/low');

    frontier.close();
  });

  it('respeita taxa de requisição no HostRateLimiter', async () => {
    const limiter = new HostRateLimiter(5, 5);
    limiter.setCrawlDelay('github.com', 0.05); // 50ms crawl-delay

    const start = Date.now();
    await limiter.acquire('github.com');
    await limiter.acquire('github.com');
    const elapsed = Date.now() - start;

    expect(elapsed).toBeGreaterThanOrEqual(40);
  });

  it('permite leasing atômico em lote com claimBatch', () => {
    const frontier = new PersistentFrontier(dbPath);

    for (let i = 1; i <= 5; i++) {
      frontier.enqueue({
        url_or_ref: `https://github.com/org/repo-${i}`,
        host: 'github.com',
        kind: 'repo',
        priority: i,
      });
    }

    expect(frontier.countByState('pending')).toBe(5);

    // Requisita batch de 3
    const batch = frontier.claimBatch(3);
    expect(batch.length).toBe(3);
    expect(batch[0].url_or_ref).toBe('https://github.com/org/repo-5');
    expect(batch[1].url_or_ref).toBe('https://github.com/org/repo-4');
    expect(batch[2].url_or_ref).toBe('https://github.com/org/repo-3');
    expect(batch.every((b) => b.state === 'processing')).toBe(true);

    expect(frontier.countByState('pending')).toBe(2);
    expect(frontier.countByState('processing')).toBe(3);

    frontier.close();
  });
});
