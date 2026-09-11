import test from 'node:test';
import assert from 'node:assert/strict';
import {
  FirecrawlClient,
  FirecrawlScrapeOptionsSchema,
  FirecrawlScrapeResponseSchema,
  CircuitBreaker
} from './firecrawl-client.js';

test('Firecrawl Contract Suite — Schemas Zod & Invariantes', async (t) => {
  await t.test('deve validar opções padrão e preencher defaults', () => {
    const result = FirecrawlScrapeOptionsSchema.safeParse({
      url: 'https://example.com'
    });
    assert.equal(result.success, true);
    if (result.success) {
      assert.equal(result.data.onlyMainContent, true);
      assert.equal(result.data.maxAge, 172800000);
      assert.deepEqual(result.data.formats, ['markdown']);
      assert.deepEqual(result.data.parsers, ['pdf']);
    }
  });

  await t.test('deve rejeitar payload sem URL ou com URL inválida (fail-closed)', () => {
    const noUrl = FirecrawlScrapeOptionsSchema.safeParse({});
    assert.equal(noUrl.success, false);

    const invalidUrl = FirecrawlScrapeOptionsSchema.safeParse({ url: 'nao-e-uma-url' });
    assert.equal(invalidUrl.success, false);
  });

  await t.test('deve aceitar formatos canônicos especificados pelo skill firecrawl-scrape', () => {
    const valid = FirecrawlScrapeOptionsSchema.safeParse({
      url: 'https://example.com/docs',
      formats: ['markdown', 'links', 'html'],
      waitFor: 3000
    });
    assert.equal(valid.success, true);
    if (valid.success) {
      assert.equal(valid.data.waitFor, 3000);
      assert.deepEqual(valid.data.formats, ['markdown', 'links', 'html']);
    }
  });
});

test('Firecrawl Circuit Breaker & Resiliência Suite', async (t) => {
  await t.test('deve iniciar em CLOSED e transitar para OPEN após 3 falhas', () => {
    const cb = new CircuitBreaker(3, 1000);
    assert.equal(cb.getState(), 'CLOSED');
    assert.equal(cb.canExecute(), true);

    cb.recordFailure();
    assert.equal(cb.getState(), 'CLOSED');
    cb.recordFailure();
    assert.equal(cb.getState(), 'CLOSED');
    cb.recordFailure();
    assert.equal(cb.getState(), 'OPEN');
    assert.equal(cb.canExecute(), false);
  });

  await t.test('deve resetar o contador e voltar para CLOSED após sucesso', () => {
    const cb = new CircuitBreaker(3, 1000);
    cb.recordFailure();
    cb.recordFailure();
    cb.recordSuccess();
    assert.equal(cb.getState(), 'CLOSED');
    assert.equal(cb.canExecute(), true);
  });
});

test('Firecrawl Client — Execução e Mocking HTTP', async (t) => {
  await t.test('deve retornar erro BAD_REQUEST de forma limpa quando url for omitida', async () => {
    const client = new FirecrawlClient({ apiKey: 'fc-dummy' });
    const response = await client.scrape({
      onlyMainContent: true
    });
    assert.equal(response.success, false);
    assert.equal(response.code, 'BAD_REQUEST');
  });

  await t.test('deve retornar AUTH_MISSING caso chave de API não esteja configurada', async () => {
    const client = new FirecrawlClient({ apiKey: '' });
    const response = await client.scrape({ url: 'https://example.com' });
    assert.equal(response.success, false);
    assert.equal(response.code, 'AUTH_MISSING');
  });
});

test('Firecrawl Client — Teste de Integração Real contra API v2', async (t) => {
  const apiKey = process.env.FIRECRAWL_API_KEY;
  if (!apiKey) {
    t.skip('FIRECRAWL_API_KEY ausente no ambiente de teste');
    return;
  }

  await t.test('deve extrair markdown e metadados de https://example.com via v2/scrape', async () => {
    const client = new FirecrawlClient({ apiKey });
    const response = await client.scrape({
      url: 'https://example.com',
      onlyMainContent: true,
      maxAge: 172800000,
      formats: ['markdown']
    });

    assert.equal(response.success, true);
    assert.ok(response.data);
    assert.ok(response.data.markdown?.includes('Example Domain'));
    assert.ok(response.data.metadata);
    assert.equal(response.data.metadata?.title, 'Example Domain');
    assert.equal(response.data.metadata?.statusCode, 200);
  });

  await t.test('deve executar busca web via v2/search e retornar até 3 resultados', async () => {
    const client = new FirecrawlClient({ apiKey });
    const response = await client.search({
      query: 'ClickUp Super Agents AI',
      limit: 3
    });

    assert.equal(response.success, true);
    assert.ok(response.data);
    assert.ok(response.data.web);
    assert.ok(response.data.web.length > 0);
    assert.ok(response.data.web[0].title);
    assert.ok(response.data.web[0].url);
  });

  await t.test('deve iniciar um job de agent/deep research e verificar status via v2/agent', async () => {
    const client = new FirecrawlClient({ apiKey });
    const startRes = await client.startAgent({
      prompt: 'Identify top features of ClickUp Brain'
    });

    assert.equal(startRes.success, true);
    assert.ok(startRes.id);

    const statusRes = await client.getAgentStatus(startRes.id);
    assert.equal(statusRes.success, true);
    assert.ok(['processing', 'completed'].includes(statusRes.status || ''));
  });
});


