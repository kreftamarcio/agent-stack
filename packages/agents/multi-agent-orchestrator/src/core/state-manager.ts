/**
 * State Manager
 *
 * Design decision: State management is decoupled from the orchestrator
 * through an adapter pattern. This allows:
 * - In-memory state for development/testing (zero dependencies)
 * - Redis state for production (distributed, persistent)
 * - Custom adapters for specialized use cases (DynamoDB, etc.)
 *
 * Trade-off: The adapter interface is intentionally minimal (get/set/delete/list)
 * rather than exposing Redis-specific features. This sacrifices some Redis power
 * for portability. Complex state operations should be composed from primitives.
 */

export interface StateAdapter {
  get<T>(key: string): Promise<T | null>;
  set<T>(key: string, value: T, ttl?: number): Promise<void>;
  delete(key: string): Promise<boolean>;
  list(prefix: string): Promise<string[]>;
  exists(key: string): Promise<boolean>;
}

export interface StateManagerConfig {
  adapter: StateAdapter;
  namespace?: string;
  defaultTTL?: number;
}

export class StateManager {
  private readonly adapter: StateAdapter;
  private readonly namespace: string;
  private readonly defaultTTL: number;

  constructor(config: StateManagerConfig) {
    this.adapter = config.adapter;
    this.namespace = config.namespace ?? 'mao'; // multi-agent-orchestrator
    this.defaultTTL = config.defaultTTL ?? 3600; // 1 hour
  }

  private key(raw: string): string {
    return `${this.namespace}:${raw}`;
  }

  async getAgentState<T>(agentName: string, runId: string): Promise<T | null> {
    return this.adapter.get<T>(this.key(`agent:${agentName}:${runId}`));
  }

  async setAgentState<T>(
    agentName: string,
    runId: string,
    state: T,
    ttl?: number
  ): Promise<void> {
    await this.adapter.set(
      this.key(`agent:${agentName}:${runId}`),
      state,
      ttl ?? this.defaultTTL
    );
  }

  async getRunContext(runId: string): Promise<Record<string, unknown> | null> {
    return this.adapter.get(this.key(`run:${runId}:context`));
  }

  async setRunContext(
    runId: string,
    context: Record<string, unknown>
  ): Promise<void> {
    await this.adapter.set(
      this.key(`run:${runId}:context`),
      context,
      this.defaultTTL
    );
  }

  async listActiveRuns(): Promise<string[]> {
    const keys = await this.adapter.list(this.key('run:'));
    return keys.map((k) => k.replace(`${this.namespace}:run:`, '').split(':')[0]);
  }

  async cleanup(runId: string): Promise<void> {
    const keys = await this.adapter.list(this.key(`run:${runId}`));
    const agentKeys = await this.adapter.list(this.key(`agent:`));

    const runAgentKeys = agentKeys.filter((k) => k.includes(runId));

    await Promise.all(
      [...keys, ...runAgentKeys].map((k) => this.adapter.delete(k))
    );
  }
}

/**
 * In-Memory State Adapter
 * Use for development, testing, and single-instance deployments.
 */
export class InMemoryAdapter implements StateAdapter {
  private store = new Map<string, { value: unknown; expiresAt?: number }>();

  async get<T>(key: string): Promise<T | null> {
    const entry = this.store.get(key);
    if (!entry) return null;

    if (entry.expiresAt && Date.now() > entry.expiresAt) {
      this.store.delete(key);
      return null;
    }

    return entry.value as T;
  }

  async set<T>(key: string, value: T, ttl?: number): Promise<void> {
    this.store.set(key, {
      value,
      ...(ttl ? { expiresAt: Date.now() + ttl * 1000 } : {}),
    });
  }

  async delete(key: string): Promise<boolean> {
    return this.store.delete(key);
  }

  async list(prefix: string): Promise<string[]> {
    const keys: string[] = [];
    for (const key of this.store.keys()) {
      if (key.startsWith(prefix)) {
        keys.push(key);
      }
    }
    return keys;
  }

  async exists(key: string): Promise<boolean> {
    return this.store.has(key);
  }

  clear(): void {
    this.store.clear();
  }
}

/**
 * Redis State Adapter
 * Use for production distributed deployments.
 * Requires `ioredis` as a peer dependency.
 */
export class RedisAdapter implements StateAdapter {
  private readonly client: import('ioredis').Redis;

  constructor(client: import('ioredis').Redis) {
    this.client = client;
  }

  async get<T>(key: string): Promise<T | null> {
    const raw = await this.client.get(key);
    if (!raw) return null;
    return JSON.parse(raw) as T;
  }

  async set<T>(key: string, value: T, ttl?: number): Promise<void> {
    const serialized = JSON.stringify(value);
    if (ttl) {
      await this.client.setex(key, ttl, serialized);
    } else {
      await this.client.set(key, serialized);
    }
  }

  async delete(key: string): Promise<boolean> {
    const result = await this.client.del(key);
    return result > 0;
  }

  async list(prefix: string): Promise<string[]> {
    // Use SCAN for production safety (non-blocking)
    const keys: string[] = [];
    let cursor = '0';

    do {
      const [nextCursor, batch] = await this.client.scan(
        cursor,
        'MATCH',
        `${prefix}*`,
        'COUNT',
        100
      );
      cursor = nextCursor;
      keys.push(...batch);
    } while (cursor !== '0');

    return keys;
  }

  async exists(key: string): Promise<boolean> {
    const result = await this.client.exists(key);
    return result === 1;
  }
}
