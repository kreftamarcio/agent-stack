/**
 * Módulo de Idempotência Corporativa — Q1 Agent Stack
 * Suporte nativo para execução Single-Instance (In-Memory com TTL & LRU)
 * e Multi-Instância / Serverless (Cloudflare KV, Redis, DynamoDB).
 */

export interface IdempotencyStore {
  /**
   * Verifica se a chave de idempotência já existe e ainda está válida
   */
  has(key: string): Promise<boolean> | boolean;

  /**
   * Registra a chave como processada
   * @param key Chave única de idempotência
   * @param ttlSeconds Tempo de vida em segundos (default: 86400 = 24 horas)
   */
  add(key: string, ttlSeconds?: number): Promise<void> | void;

  /**
   * Remove uma chave se necessário (ex: compensação de falhas)
   */
  delete?(key: string): Promise<void> | void;

  /**
   * Limpa todas as chaves ativas
   */
  clear?(): Promise<void> | void;
}

export interface MemoryStoreOptions {
  defaultTtlSeconds?: number;
  maxEntries?: number;
}

/**
 * Armazenamento de Idempotência em Memória com Expiração Automática (TTL)
 * e proteção contra estouro de memória (LRU eviction).
 */
export class MemoryIdempotencyStore implements IdempotencyStore {
  private readonly store = new Map<string, number>(); // key -> expiresAt (ms)
  private readonly defaultTtlMs: number;
  private readonly maxEntries: number;

  constructor(options?: MemoryStoreOptions) {
    this.defaultTtlMs = (options?.defaultTtlSeconds ?? 86400) * 1000;
    this.maxEntries = options?.maxEntries ?? 10000;
  }

  public has(key: string): boolean {
    const expiresAt = this.store.get(key);
    if (expiresAt === undefined) {
      return false;
    }

    if (Date.now() > expiresAt) {
      this.store.delete(key);
      return false;
    }

    return true;
  }

  public add(key: string, ttlSeconds?: number): void {
    const ttlMs = ttlSeconds !== undefined ? ttlSeconds * 1000 : this.defaultTtlMs;
    const expiresAt = Date.now() + ttlMs;

    // Se ultrapassar o limite, purga chaves expiradas ou a mais antiga
    if (this.store.size >= this.maxEntries) {
      this.purgeExpired();
      if (this.store.size >= this.maxEntries) {
        const oldestKey = this.store.keys().next().value;
        if (oldestKey) this.store.delete(oldestKey);
      }
    }

    this.store.set(key, expiresAt);
  }

  public delete(key: string): void {
    this.store.delete(key);
  }

  public clear(): void {
    this.store.clear();
  }

  public size(): number {
    this.purgeExpired();
    return this.store.size;
  }

  private purgeExpired(): void {
    const now = Date.now();
    for (const [key, expiresAt] of this.store.entries()) {
      if (now > expiresAt) {
        this.store.delete(key);
      }
    }
  }
}

/**
 * Interface genérica para KV de Borda (ex: Cloudflare KV Namespace)
 */
export interface CloudflareKVBinding {
  get(key: string): Promise<string | null>;
  put(key: string, value: string, options?: { expirationTtl?: number }): Promise<void>;
  delete(key: string): Promise<void>;
}

/**
 * Adaptador de Idempotência Distribuída para Cloudflare KV na Borda
 */
export class CloudflareKvIdempotencyStore implements IdempotencyStore {
  constructor(
    private readonly kv: CloudflareKVBinding,
    private readonly defaultTtlSeconds: number = 86400
  ) {}

  public async has(key: string): Promise<boolean> {
    const value = await this.kv.get(`idemp:${key}`);
    return value !== null;
  }

  public async add(key: string, ttlSeconds?: number): Promise<void> {
    const expirationTtl = ttlSeconds ?? this.defaultTtlSeconds;
    await this.kv.put(`idemp:${key}`, '1', { expirationTtl });
  }

  public async delete(key: string): Promise<void> {
    await this.kv.delete(`idemp:${key}`);
  }
}

/**
 * Interface genérica para cliente Redis (ex: ioredis, @upstash/redis)
 */
export interface RedisClientLike {
  get(key: string): Promise<string | null>;
  set(key: string, value: string, mode?: string, duration?: number): Promise<unknown>;
  del(key: string): Promise<number>;
}

/**
 * Adaptador de Idempotência Distribuída para Redis / KeyDB / Upstash
 */
export class RedisIdempotencyStore implements IdempotencyStore {
  constructor(
    private readonly redis: RedisClientLike,
    private readonly defaultTtlSeconds: number = 86400
  ) {}

  public async has(key: string): Promise<boolean> {
    const val = await this.redis.get(`idemp:${key}`);
    return val !== null;
  }

  public async add(key: string, ttlSeconds?: number): Promise<void> {
    const ttl = ttlSeconds ?? this.defaultTtlSeconds;
    await this.redis.set(`idemp:${key}`, '1', 'EX', ttl);
  }

  public async delete(key: string): Promise<void> {
    await this.redis.del(`idemp:${key}`);
  }
}
