import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { WasmSandboxHarness } from './wasm-sandbox-harness.js';

describe('Adversarial Sandbox & Evaluation Harness — Verification Suite', () => {

  it('deve executar código determinístico e capturar o resultado com digest SHA-256', async () => {
    const harness = new WasmSandboxHarness({ timeoutMs: 1000 });
    const code = `
      const a = inputs.x;
      const b = inputs.y;
      result = { sum: a + b, product: a * b };
    `;

    const res = await harness.executeIsolated(code, { x: 15, y: 3 });

    assert.equal(res.status, 'SUCCESS');
    assert.deepEqual(res.output, { sum: 18, product: 45 });
    assert.match(res.sha256Digest, /^[a-f0-9]{64}$/);
    assert.ok(res.durationMs < 1000);
  });

  it('deve interromper loop infinito e aplicar timeout estrito', async () => {
    const harness = new WasmSandboxHarness({ timeoutMs: 100 });
    const infiniteLoopCode = `
      let count = 0;
      while (true) {
        count++;
      }
    `;

    const res = await harness.executeIsolated(infiniteLoopCode);

    assert.equal(res.status, 'TIMEOUT_EXCEEDED');
    assert.match(res.error!, /limite máximo estrito de 100ms/);
    assert.match(res.sha256Digest, /^[a-f0-9]{64}$/);
  });

  it('deve bloquear imediatamente tentativa de escape via require ou process', async () => {
    const harness = new WasmSandboxHarness();
    const maliciousCode = `
      const fs = require('node:fs');
      result = fs.readFileSync('/etc/passwd', 'utf8');
    `;

    const res = await harness.executeIsolated(maliciousCode);

    assert.equal(res.status, 'SECURITY_VIOLATION');
    assert.match(res.error!, /Violação de segurança detectada/);
  });

  it('deve impedir poluição de protótipos globais (Prototype Pollution Protection)', async () => {
    const harness = new WasmSandboxHarness();
    const pollutionCode = `
      try {
        Object.prototype.isAdmin = true;
      } catch (e) {
        result = { errorCaught: true };
      }
    `;

    const res = await harness.executeIsolated(pollutionCode);

    // O protótipo está congelado, não deve vazar para o ambiente hospedeiro
    assert.equal((Object.prototype as any).isAdmin, undefined);
    assert.equal(res.status, 'SUCCESS');
  });

  it('deve isolar falhas de runtime sem derrubar o processo do orquestrador', async () => {
    const harness = new WasmSandboxHarness();
    const failingCode = `
      const obj = null;
      result = obj.nonExistentMethod();
    `;

    const res = await harness.executeIsolated(failingCode);

    assert.equal(res.status, 'RUNTIME_ERROR');
    assert.match(res.error!, /null/);
    assert.match(res.sha256Digest, /^[a-f0-9]{64}$/);
  });

  it('deve garantir que as entradas fornecidas são imutáveis (freeze)', async () => {
    const harness = new WasmSandboxHarness();
    const mutationCode = `
      try {
        inputs.param = 'mutated';
      } catch (e) {
        result = { mutationBlocked: true };
      }
    `;

    const originalInputs = { param: 'original' };
    const res = await harness.executeIsolated(mutationCode, originalInputs);

    assert.equal(originalInputs.param, 'original');
  });

});
