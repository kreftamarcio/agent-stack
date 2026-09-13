import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { GitHubEngineAdapter, MultiEnginePool } from './multi-engine-pool.js';
import { CASStorage } from './cas-storage.js';
import { TriadLogger } from './triad-logger.js';
import fs from 'node:fs';
import path from 'node:path';

describe('MultiEnginePool & GitHubEngineAdapter — Resiliência e Rate Limit 429', () => {
  const testDir = path.resolve('.tmp_test_harvester_pool');
  if (!fs.existsSync(testDir)) fs.mkdirSync(testDir, { recursive: true });

  const cas = new CASStorage(path.join(testDir, 'cas'));
  const logger = new TriadLogger(path.join(testDir, 'triad.log'));

  it('deve instanciar o pool com todos os adaptadores configurados', () => {
    const pool = new MultiEnginePool(cas, logger);
    const adapters = pool.getAllAdapters();
    assert.equal(adapters.length, 4);
    assert.ok(pool.getAdapter('github'));
    assert.ok(pool.getAdapter('serper'));
    assert.ok(pool.getAdapter('firecrawl'));
    assert.ok(pool.getAdapter('e2b'));
  });

  it('deve detectar HTTP 429, tentar novamente e registrar estado de rate limit', async () => {
    const adapter = new GitHubEngineAdapter(cas, logger, 'ghp_mock_token');
    const originalFetch = globalThis.fetch;

    let calls = 0;
    try {
      globalThis.fetch = (async () => {
        calls++;
        if (calls === 1) {
          return {
            ok: false,
            status: 429,
            headers: new Headers({
              'retry-after': '0',
              'x-ratelimit-remaining': '0',
              'x-ratelimit-reset': String(Math.floor(Date.now() / 1000) + 60)
            })
          } as Response;
        }
        return {
          ok: true,
          status: 200,
          headers: new Headers({
            'etag': 'test-etag-123',
            'x-ratelimit-remaining': '4999'
          }),
          text: async () => '# Test Skill Content'
        } as Response;
      }) as typeof fetch;

      const target = {
        id: 'test-repo',
        sourceUrl: 'https://raw.githubusercontent.com/test/repo/main/SKILL.md',
        provider: 'github' as const
      };

      const result = await adapter.fetch(target, { maxRetries: 2, maxWaitMs: 1000 });
      assert.equal(result.content, '# Test Skill Content');
      assert.equal(calls, 2); // Houve 1 retry após 429
    } finally {
      globalThis.fetch = originalFetch;
    }
  });

  it('deve sinalizar status rate_limited quando a cota é exaurida persistentemente', async () => {
    const adapter = new GitHubEngineAdapter(cas, logger, 'ghp_mock_token');
    const originalFetch = globalThis.fetch;

    try {
      globalThis.fetch = (async () => {
        return {
          ok: false,
          status: 429,
          headers: new Headers({
            'retry-after': '1',
            'x-ratelimit-remaining': '0',
            'x-ratelimit-reset': String(Math.floor(Date.now() / 1000) + 3600)
          })
        } as Response;
      }) as typeof fetch;

      const target = {
        id: 'test-exhausted-repo',
        sourceUrl: 'https://raw.githubusercontent.com/test/exhausted/main/SKILL.md',
        provider: 'github' as const
      };

      await assert.rejects(
        async () => {
          await adapter.fetch(target, { maxRetries: 1, maxWaitMs: 50 });
        },
        /GitHub Rate Limit atingido/
      );

      const health = await adapter.health();
      assert.equal(health.status, 'rate_limited');
      assert.equal(health.remainingQuota, 0);
      assert.ok(health.rateLimitReset);
    } finally {
      globalThis.fetch = originalFetch;
      // Limpeza
      if (fs.existsSync(testDir)) fs.rmSync(testDir, { recursive: true, force: true });
    }
  });
});
