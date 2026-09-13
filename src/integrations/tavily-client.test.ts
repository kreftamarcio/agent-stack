import test from 'node:test';
import assert from 'node:assert/strict';
import {
  TavilyClient,
  TavilySearchOptionsSchema,
  TavilyExtractOptionsSchema,
  CircuitBreaker
} from './tavily-client.js';

test('Tavily Contract Suite — Schemas Zod & Invariantes', async (t) => {
  await t.test('deve validar opções padrão e preencher defaults', () => {
    const result = TavilySearchOptionsSchema.safeParse({
      query: 'ClickUp AI agents'
    });
    assert.equal(result.success, true);
    if (result.success) {
      assert.equal(result.data.search_depth, 'basic');
      assert.equal(result.data.max_results, 5);
      assert.equal(result.data.include_answer, false);
      assert.equal(result.data.include_images, false);
    }
  });

  await t.test('deve rejeitar payload sem query ou com query vazia (fail-closed)', () => {
    const noQuery = TavilySearchOptionsSchema.safeParse({});
    assert.equal(noQuery.success, false);

    const emptyQuery = TavilySearchOptionsSchema.safeParse({ query: '' });
    assert.equal(emptyQuery.success, false);
  });

  await t.test('deve validar opções de extract com URLs válidas', () => {
    const valid = TavilyExtractOptionsSchema.safeParse({
      urls: ['https://example.com', 'https://example.org']
    });
    assert.equal(valid.success, true);

    const invalid = TavilyExtractOptionsSchema.safeParse({
      urls: ['nao-e-url']
    });
    assert.equal(invalid.success, false);
  });
});

test('Tavily Circuit Breaker Suite', async (t) => {
  await t.test('deve transitar para OPEN após 3 falhas consecutivas', () => {
    const cb = new CircuitBreaker(3, 1000);
    assert.equal(cb.getState(), 'CLOSED');
    cb.recordFailure();
    cb.recordFailure();
    cb.recordFailure();
    assert.equal(cb.getState(), 'OPEN');
    assert.equal(cb.canExecute(), false);
  });
});

test('Tavily Client — Teste de Integração contra API Tavily', async (t) => {
  const apiKey = process.env.TAVILY_API_KEY;
  const isMock = !apiKey;
  const originalFetch = globalThis.fetch;

  if (isMock) {
    globalThis.fetch = (async () => ({
      ok: true,
      status: 200,
      json: async () => ({
        query: 'ClickUp Super Agents AI',
        results: [
          {
            title: 'ClickUp Brain & Super Agents',
            url: 'https://clickup.com/features/ai',
            content: 'Autonomous AI agents for ClickUp workflows',
            score: 0.99
          }
        ]
      })
    })) as typeof fetch;
  }

  try {
    await t.test('deve buscar resultados sobre ClickUp AI agents via /search', async () => {
      const client = new TavilyClient({ apiKey: apiKey || 'tvly-deterministic-mock' });
      const response = await client.search({
        query: 'ClickUp Super Agents AI',
        max_results: 3
      });

      assert.equal(response.success, true);
      assert.ok(response.data);
      assert.ok(response.data.results);
      assert.ok(response.data.results.length > 0);
      assert.ok(response.data.results[0].title);
      assert.ok(response.data.results[0].url);
    });
  } finally {
    if (isMock) {
      globalThis.fetch = originalFetch;
    }
  }
});
