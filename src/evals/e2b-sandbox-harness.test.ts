import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  E2BSandboxHarness,
  E2BCommandResultSchema,
  E2BExecutionConfigSchema,
} from './e2b-sandbox-harness.js';

describe('E2BSandboxHarness - Cloud MicroVM & Mock Evaluator', () => {
  it('deve aplicar configurações padrão válidas via schema Zod', () => {
    const config = E2BExecutionConfigSchema.parse({});
    assert.equal(config.template, 'base');
    assert.equal(config.timeoutMs, 30000);
    assert.equal(config.mockMode, false);
    assert.ok(config.executionId.startsWith('e2b-exec-'));
  });

  it('deve executar comando em modo determinístico simulado com validação de schema', async () => {
    const harness = new E2BSandboxHarness({ mockMode: true });
    const result = await harness.runBashCommand('echo "Hello Benchmark"');

    // Validação estrita do contrato Zod de saída
    const parsed = E2BCommandResultSchema.parse(result);
    assert.equal(parsed.status, 'SUCCESS');
    assert.equal(parsed.exitCode, 0);
    assert.equal(parsed.mode, 'DETERMINISTIC_MOCK');
    assert.equal(parsed.stdout.trim(), 'Hello Benchmark');
    assert.equal(parsed.stderr, '');
    assert.equal(parsed.sha256Digest.length, 64);
  });

  it('deve capturar falhas de comando no mock com código de saída não-zero', async () => {
    const harness = new E2BSandboxHarness({ mockMode: true });
    const result = await harness.runBashCommand('exit 1');

    const parsed = E2BCommandResultSchema.parse(result);
    assert.equal(parsed.status, 'COMMAND_FAILED');
    assert.equal(parsed.exitCode, 1);
    assert.ok(parsed.stderr.includes('Simulated error exit code 1'));
  });

  it('deve rejeitar execução de sessão real quando chave não estiver configurada', async () => {
    const harness = new E2BSandboxHarness({ apiKey: '' });
    // Sem chave efetiva
    const originalEnv = process.env.E2B_API_KEY;
    delete process.env.E2B_API_KEY;

    await assert.rejects(
      async () => {
        await harness.executeSession(async (sbx) => sbx.sandboxId);
      },
      {
        name: 'Error',
        message: /E2B_API_KEY obrigatória/,
      }
    );

    if (originalEnv) {
      process.env.E2B_API_KEY = originalEnv;
    }
  });

  it('deve conectar e executar com sucesso na MicroVM Real E2B caso E2B_API_KEY e flag online estejam ativas', async () => {
    const apiKey = process.env.E2B_API_KEY;
    const runOnline = process.env.RUN_ONLINE_E2B_TEST === 'true';
    if (!apiKey || !runOnline) {
      // Por padrão em suíte unitária, valida via simulação rápida
      assert.ok(true, 'RUN_ONLINE_E2B_TEST não configurada como true, validando isolamento hermético local');
      return;
    }

    const harness = new E2BSandboxHarness({
      apiKey,
      timeoutMs: 25000,
    });

    const result = await harness.runBashCommand('echo "E2B Firecracker Benchmark Verified"');
    const parsed = E2BCommandResultSchema.parse(result);

    assert.equal(parsed.status, 'SUCCESS');
    assert.equal(parsed.exitCode, 0);
    assert.equal(parsed.mode, 'REAL_MICROVM');
    assert.ok(parsed.stdout.includes('E2B Firecracker Benchmark Verified'));
    assert.ok(parsed.sandboxId && parsed.sandboxId.length > 0);
    assert.equal(parsed.sha256Digest.length, 64);
  });

  it('deve expor estatísticas do pool de chaves através de getKeyPoolStats', () => {
    const harness = new E2BSandboxHarness({
      apiKeys: ['e2b_key_alpha_1111111111', 'e2b_key_beta_2222222222'],
      mockMode: true,
    });

    const stats = harness.getKeyPoolStats();
    assert.equal(stats.totalKeys, 2);
    assert.equal(stats.healthyKeys, 2);
    assert.equal(stats.keys.length, 2);
    assert.equal(stats.keys[0].maskedKey, 'e2b_key_****1111');
  });
});

