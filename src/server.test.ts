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

  it('POST /api/auth/login deve autenticar com sucesso para mkflindinho / @@##12503202', async () => {
    const res = await fetch(`http://127.0.0.1:${TEST_PORT}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username: 'mkflindinho', password: '@@##12503202' })
    });
    assert.equal(res.status, 200);
    const data = await res.json() as any;
    assert.equal(data.ok, true);
    assert.ok(data.token);
    assert.equal(data.user.username, 'mkflindinho');
  });

  it('POST /api/auth/login deve rejeitar senhas incorretas com 401', async () => {
    const res = await fetch(`http://127.0.0.1:${TEST_PORT}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username: 'mkflindinho', password: 'senha_errada' })
    });
    assert.equal(res.status, 401);
    const data = await res.json() as any;
    assert.equal(data.ok, false);
  });

  it('GET /api/auth/verify deve validar token Bearer', async () => {
    const res = await fetch(`http://127.0.0.1:${TEST_PORT}/api/auth/verify`, {
      headers: { 'Authorization': 'Bearer test_token' }
    });
    assert.equal(res.status, 200);
    const data = await res.json() as any;
    assert.equal(data.ok, true);
    assert.equal(data.authenticated, true);
  });

  it('GET /api/oauth/callback deve responder 200 com status ACTIVE', async () => {
    const res = await fetch(`http://127.0.0.1:${TEST_PORT}/api/oauth/callback`);
    assert.equal(res.status, 200);
    const data = await res.json() as any;
    assert.equal(data.ok, true);
    assert.equal(data.status, 'ACTIVE');
  });

  it('POST /api/master-webhook deve processar evento com sucesso', async () => {
    const res = await fetch(`http://127.0.0.1:${TEST_PORT}/api/master-webhook`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ event: 'test_event' })
    });
    assert.equal(res.status, 200);
    const data = await res.json() as any;
    assert.equal(data.ok, true);
    assert.equal(data.status, 'SUCCESS');
    assert.equal(data.circuit_breaker, 'CLOSED');
  });

  it('GET /api/ai deve reportar 80 skills e 568 modelos Hugging Face Free', async () => {
    const res = await fetch(`http://127.0.0.1:${TEST_PORT}/api/ai`);
    assert.equal(res.status, 200);
    const data = await res.json() as any;
    assert.equal(data.ok, true);
    assert.equal(data.success, true);
    assert.equal(data.total_catalog_skills, 80);
    assert.ok(data.total_free_ai_models >= 500);
  });

  it('GET /api/shield-audit deve reportar status ENFORCING', async () => {
    const res = await fetch(`http://127.0.0.1:${TEST_PORT}/api/shield-audit`);
    assert.equal(res.status, 200);
    const data = await res.json() as any;
    assert.equal(data.ok, true);
    assert.equal(data.status, 'ENFORCING');
  });

  it('GET /api/auth/repair deve executar auto-correção cirúrgica', async () => {
    const res = await fetch(`http://127.0.0.1:${TEST_PORT}/api/auth/repair`);
    assert.equal(res.status, 200);
    const data = await res.json() as any;
    assert.equal(data.ok, true);
    assert.ok(Array.isArray(data.checks?.repaired_items));
  });

  it('GET /api/skills-catalog deve listar skills com limite', async () => {
    const res = await fetch(`http://127.0.0.1:${TEST_PORT}/api/skills-catalog?limit=3`);
    assert.equal(res.status, 200);
    const data = await res.json() as any;
    assert.equal(data.ok, true);
    assert.equal(data.skills.length, 3);
  });

  it('GET /api/ai/models/huggingface deve entregar o catálogo de modelos gratuitos', async () => {
    const res = await fetch(`http://127.0.0.1:${TEST_PORT}/api/ai/models/huggingface`);
    assert.equal(res.status, 200);
    const data = await res.json() as any;
    assert.ok(data.total_models >= 500);
    assert.ok(Array.isArray(data.models));
  });

  it('GET /api/ai/auth deve retornar status de autenticação das IAs Hugging Face', async () => {
    const res = await fetch(`http://127.0.0.1:${TEST_PORT}/api/ai/auth`);
    assert.equal(res.status, 200);
    const data = await res.json() as any;
    assert.equal(data.ok, true);
    assert.equal(data.authenticated, true);
    assert.equal(data.username, 'mkfdev12');
    assert.equal(data.serverless_inference_enabled, true);
  });

  it('POST /api/ai/infer deve executar inferência serverless sob contrato', async () => {
    const res = await fetch(`http://127.0.0.1:${TEST_PORT}/api/ai/infer`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        task: 'fill-mask',
        model: 'distilbert/distilbert-base-uncased',
        inputs: { text: 'Artificial Intelligence is very [MASK].' }
      })
    });
    assert.equal(res.status, 200);
    const data = await res.json() as any;
    assert.equal(data.ok, true);
    assert.equal(data.task, 'fill-mask');
    assert.ok(Array.isArray(data.data));
  });
});
