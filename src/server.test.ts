import { describe, it, before, after } from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import app from './server.js';

describe('Production Server & Health Gate (Hugging Face Spaces & Docker)', () => {
  let server: http.Server;
  const TEST_PORT = 7869;

  before(async () => {
    return new Promise((resolve) => {
      server = app.listen(TEST_PORT, () => resolve());
    });
  });

  after(async () => {
    return new Promise((resolve) => {
      server.close(() => resolve());
    });
  });

  it('GET /api/health deve responder 200 com status healthy e endpoints ativos', async () => {
    const res = await fetch(`http://127.0.0.1:${TEST_PORT}/api/health`);
    assert.equal(res.status, 200);
    const data = await res.json() as any;
    assert.equal(data.status, 'healthy');
    assert.equal(data.ok, true);
    assert.equal(data.engine, 'q1-agent-stack');
    assert.ok(Array.isArray(data.active_endpoints));
    assert.ok(data.active_endpoints.includes('/api/webhooks/clickup'));
  });

  it('GET /api/skills/catalog deve responder 200 e confirmar metadados', async () => {
    const res = await fetch(`http://127.0.0.1:${TEST_PORT}/api/skills/catalog`);
    assert.equal(res.status, 200);
    const data = await res.json() as any;
    assert.equal(data.status, 'ok');
    assert.equal(data.total_packages, 80);
  });

  it('GET / deve entregar o portal HTML', async () => {
    const res = await fetch(`http://127.0.0.1:${TEST_PORT}/`);
    assert.equal(res.status, 200);
    const text = await res.text();
    assert.ok(text.includes('html') || text.includes('Q1'));
  });
});
