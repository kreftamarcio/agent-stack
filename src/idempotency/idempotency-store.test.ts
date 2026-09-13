import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  MemoryIdempotencyStore,
  CloudflareKvIdempotencyStore,
  RedisIdempotencyStore,
  CloudflareKVBinding,
  RedisClientLike
} from './idempotency-store.js';

describe('Idempotency Subsystem — Contratos Estritos & Multi-Armazenamento', () => {
  describe('MemoryIdempotencyStore', () => {
    it('deve registrar e detectar chave duplicada corretamente', () => {
      const store = new MemoryIdempotencyStore();
      const key = 'event_clickup_task_12345';

      assert.equal(store.has(key), false);
      store.add(key);
      assert.equal(store.has(key), true);
      assert.equal(store.size(), 1);
    });

    it('deve expirar chave após o término do TTL', async () => {
      // 1 segundo de TTL
      const store = new MemoryIdempotencyStore({ defaultTtlSeconds: 1 });
      const key = 'expiring_key_abc';

      store.add(key);
      assert.equal(store.has(key), true);

      // Aguarda 1100ms
      await new Promise((r) => setTimeout(r, 1100));
      assert.equal(store.has(key), false);
    });

    it('deve respeitar maxEntries e purgar entradas antigas', () => {
      const store = new MemoryIdempotencyStore({ maxEntries: 3, defaultTtlSeconds: 60 });
      store.add('k1');
      store.add('k2');
      store.add('k3');
      assert.equal(store.has('k1'), true);

      store.add('k4');
      // k1 deve ter sido evictado pelo limite de capacidade
      assert.equal(store.has('k1'), false);
      assert.equal(store.has('k4'), true);
    });

    it('deve permitir deleção e limpeza explícita', () => {
      const store = new MemoryIdempotencyStore();
      store.add('temp_key');
      assert.equal(store.has('temp_key'), true);
      store.delete('temp_key');
      assert.equal(store.has('temp_key'), false);

      store.add('a');
      store.add('b');
      store.clear();
      assert.equal(store.size(), 0);
    });
  });

  describe('CloudflareKvIdempotencyStore (Distributed Edge Mock)', () => {
    it('deve interagir com binding do Cloudflare KV respeitando prefixo e TTL', async () => {
      const kvData = new Map<string, { val: string; ttl?: number }>();
      const mockKV: CloudflareKVBinding = {
        async get(key: string) {
          const item = kvData.get(key);
          return item ? item.val : null;
        },
        async put(key: string, value: string, options?: { expirationTtl?: number }) {
          kvData.set(key, { val: value, ttl: options?.expirationTtl });
        },
        async delete(key: string) {
          kvData.delete(key);
        }
      };

      const store = new CloudflareKvIdempotencyStore(mockKV, 3600);
      assert.equal(await store.has('hook_999'), false);

      await store.add('hook_999');
      assert.equal(await store.has('hook_999'), true);
      assert.equal(kvData.get('idemp:hook_999')?.ttl, 3600);

      await store.delete('hook_999');
      assert.equal(await store.has('hook_999'), false);
    });
  });

  describe('RedisIdempotencyStore (Distributed Serverless Mock)', () => {
    it('deve persistir chaves com comando SET EX', async () => {
      const redisMap = new Map<string, string>();
      const mockRedis: RedisClientLike = {
        async get(key: string) {
          return redisMap.get(key) ?? null;
        },
        async set(key: string, value: string) {
          redisMap.set(key, value);
          return 'OK';
        },
        async del(key: string) {
          const existed = redisMap.delete(key);
          return existed ? 1 : 0;
        }
      };

      const store = new RedisIdempotencyStore(mockRedis, 7200);
      assert.equal(await store.has('webhook_event_xyz'), false);

      await store.add('webhook_event_xyz');
      assert.equal(await store.has('webhook_event_xyz'), true);
      assert.equal(redisMap.get('idemp:webhook_event_xyz'), '1');

      await store.delete('webhook_event_xyz');
      assert.equal(await store.has('webhook_event_xyz'), false);
    });
  });
});
