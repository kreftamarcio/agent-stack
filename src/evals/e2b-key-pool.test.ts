import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { E2BKeyPool, KeyPoolStatsSchema } from './e2b-key-pool.js';

describe('E2BKeyPool - Multi-Key Rotation & Automatic Failover', () => {
  it('deve instanciar com chaves customizadas e deduplicar', () => {
    const pool = new E2BKeyPool({
      keys: ['e2b_key_alpha_1234567890', 'e2b_key_beta_1234567890', 'e2b_key_alpha_1234567890'],
    });

    assert.equal(pool.size, 2);
    assert.equal(pool.hasKeys(), true);
  });

  it('deve mascarar tokens para segurança em logs e auditoria', () => {
    const pool = new E2BKeyPool();
    const masked = pool.maskKey('e2b_125879dac8d843665d6e41937fd98b0dfa9ee868');
    assert.equal(masked, 'e2b_1258****e868');
  });

  it('deve alternar chaves em Round-Robin perfeitamente', () => {
    const keyA = 'e2b_1111111111111111';
    const keyB = 'e2b_2222222222222222';
    const pool = new E2BKeyPool({ keys: [keyA, keyB] });

    assert.equal(pool.getNextKey(), keyA);
    assert.equal(pool.getNextKey(), keyB);
    assert.equal(pool.getNextKey(), keyA);
    assert.equal(pool.getNextKey(), keyB);
  });

  it('deve executar failover transparente se a primeira chave falhar', async () => {
    const keyA = 'e2b_faulty_key_aaaa';
    const keyB = 'e2b_working_key_bbbb';
    const pool = new E2BKeyPool({ keys: [keyA, keyB] });

    const attempts: string[] = [];

    const result = await pool.executeWithFailover(async (apiKey) => {
      attempts.push(apiKey);
      if (apiKey === keyA) {
        throw new Error('Rate limit 429: quota exceeded on key A');
      }
      return `Success with ${apiKey}`;
    });

    assert.equal(result, `Success with ${keyB}`);
    assert.deepEqual(attempts, [keyA, keyB]);

    const stats = pool.getPoolStats();
    KeyPoolStatsSchema.parse(stats);

    assert.equal(stats.totalFailures, 1);
    assert.equal(stats.totalExecutions, 2);
  });

  it('deve lançar erro detalhado se todas as chaves falharem', async () => {
    const pool = new E2BKeyPool({ keys: ['e2b_fail_1', 'e2b_fail_2'] });

    await assert.rejects(
      async () => {
        await pool.executeWithFailover(async () => {
          throw new Error('Fatal network partition');
        });
      },
      {
        name: 'Error',
        message: /E2BKeyPool esgotou todas as tentativas de failover/,
      }
    );
  });
});
