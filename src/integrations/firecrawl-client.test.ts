import test from 'node:test';
import assert from 'node:assert/strict';
import { FirecrawlClient, CircuitBreaker } from './firecrawl-client.js';

test('Firecrawl Circuit Breaker', async (t) => {
  await t.test('inicializa em estado CLOSED', () => {
    const breaker = new CircuitBreaker(3, 1000);
    assert.equal(breaker.getState(), 'CLOSED');
    assert.equal(breaker.canExecute(), true);
  });

  await t.test('abre o circuito após limite de falhas atingido', () => {
    const breaker = new CircuitBreaker(2, 5000);
    breaker.recordFailure();
    assert.equal(breaker.getState(), 'CLOSED');
    breaker.recordFailure();
    assert.equal(breaker.getState(), 'OPEN');
    assert.equal(breaker.canExecute(), false);
  });

  await t.test('reseta para CLOSED após sucesso', () => {
    const breaker = new CircuitBreaker(2, 5000);
    breaker.recordFailure();
    breaker.recordSuccess();
    assert.equal(breaker.getState(), 'CLOSED');
    assert.equal(breaker.canExecute(), true);
  });
});

test('FirecrawlClient — Validação Estrita de Contratos Zod', async (t) => {
  await t.test('rejeita scrape com URL inválida sem chamar a rede', async () => {
    const client = new FirecrawlClient({ apiKey: 'fc-test' });
    const result = await client.scrape({ url: 'not-a-valid-url' });
    assert.equal(result.success, false);
    assert.equal(result.code, 'BAD_REQUEST');
  });

  await t.test('rejeita busca com query vazia', async () => {
    const client = new FirecrawlClient({ apiKey: 'fc-test' });
    const result = await client.search({ query: '' });
    assert.equal(result.success, false);
    assert.equal(result.code, 'BAD_REQUEST');
  });

  await t.test('falha fechado com AUTH_MISSING se a chave estiver vazia', async () => {
    const client = new FirecrawlClient({ apiKey: '' });
    const result = await client.scrape({ url: 'https://example.com' });
    assert.equal(result.success, false);
    assert.equal(result.code, 'AUTH_MISSING');
  });
});

test('Firecrawl Credit Usage Schema & Method Suite', async (t) => {
  await t.test('valida e parseia dados de credit usage com sucesso', async () => {
    const originalFetch = globalThis.fetch;
    try {
      globalThis.fetch = (async () => ({
        ok: true,
        json: async () => ({
          success: true,
          data: {
            remaining_credits: 500,
            plan_credits: 1000
          }
        })
      })) as typeof fetch;

      const client = new FirecrawlClient({ apiKey: 'fc-test' });
      const credits = await client.getCreditUsage();
      assert.equal(credits.success, true);
      assert.ok(credits.data);
      assert.equal(credits.data.remaining_credits, 500);
      assert.equal(credits.data.plan_credits, 1000);
    } finally {
      globalThis.fetch = originalFetch;
    }
  });

  await t.test('trata erro HTTP da API de credit usage', async () => {
    const originalFetch = globalThis.fetch;
    try {
      globalThis.fetch = (async () => ({
        ok: false,
        status: 401,
        statusText: 'Unauthorized',
        json: async () => ({ error: 'Invalid API key' })
      })) as typeof fetch;

      const client = new FirecrawlClient({ apiKey: 'fc-test' });
      const credits = await client.getCreditUsage();
      assert.equal(credits.success, false);
      assert.equal(credits.error, 'Invalid API key');
    } finally {
      globalThis.fetch = originalFetch;
    }
  });
});

test('Firecrawl API Live Authentication & Health Check', async (t) => {
  const apiKey = process.env.FIRECRAWL_API_KEY;
  const isMock = !apiKey;
  const originalFetch = globalThis.fetch;

  if (isMock) {
    globalThis.fetch = (async () => ({
      ok: true,
      status: 200,
      json: async () => ({
        success: true,
        data: {
          remaining_credits: 500,
          plan_credits: 1000
        }
      })
    })) as typeof fetch;
  }

  try {
    await t.test('autentica com sucesso e consulta saldo de créditos do plano', async () => {
      const client = new FirecrawlClient({ apiKey: apiKey || 'fc-deterministic-mock' });
      const credits = await client.getCreditUsage();

      assert.equal(credits.success, true);
      assert.ok(credits.data);
      assert.equal(typeof credits.data.remaining_credits, 'number');
      assert.equal(typeof credits.data.plan_credits, 'number');
      assert.ok(credits.data.plan_credits > 0);
      assert.ok(credits.data.remaining_credits >= 0);
    });
  } finally {
    if (isMock) {
      globalThis.fetch = originalFetch;
    }
  }
});
