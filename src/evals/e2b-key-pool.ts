import { z } from 'zod';

export const KeyHealthStatusSchema = z.object({
  maskedKey: z.string(),
  isHealthy: z.boolean(),
  successCount: z.number().int().nonnegative(),
  failureCount: z.number().int().nonnegative(),
  lastUsedAt: z.number().optional(),
  lastError: z.string().optional(),
});

export type KeyHealthStatus = z.infer<typeof KeyHealthStatusSchema>;

export const KeyPoolStatsSchema = z.object({
  totalKeys: z.number().int().nonnegative(),
  healthyKeys: z.number().int().nonnegative(),
  currentIndex: z.number().int().nonnegative(),
  totalExecutions: z.number().int().nonnegative(),
  totalFailures: z.number().int().nonnegative(),
  keys: z.array(KeyHealthStatusSchema),
});

export type KeyPoolStats = z.infer<typeof KeyPoolStatsSchema>;

export const E2BKeyPoolConfigSchema = z.object({
  keys: z.array(z.string()).default([]),
  maxFailuresBeforeCooldown: z.number().int().positive().default(3),
  cooldownPeriodMs: z.number().int().positive().default(60000), // 1 minuto de cooldown
});

export type E2BKeyPoolConfig = z.infer<typeof E2BKeyPoolConfigSchema>;

interface InternalKeyRecord {
  rawKey: string;
  maskedKey: string;
  isHealthy: boolean;
  successCount: number;
  failureCount: number;
  lastUsedAt?: number;
  lastError?: string;
  cooldownUntil?: number;
}

/**
 * ⚡ E2BKeyPool
 * Gerenciador de pool multi-chave para E2B Cloud Firecracker MicroVMs.
 * 
 * Funcionalidades:
 * 1. Round-Robin balanceado para distribuição de carga e evasão de rate-limits.
 * 2. Failover automático transparente: se uma chave falhar (429, timeout, network), comuta instantaneamente para a próxima.
 * 3. Health check dinâmico com quarentena/cooldown temporário para chaves com falhas consecutivas.
 * 4. Mascaramento criptográfico seguro de tokens para conformidade de logs e auditoria.
 */
export class E2BKeyPool {
  private readonly config: E2BKeyPoolConfig;
  private readonly keysMap: Map<string, InternalKeyRecord> = new Map();
  private readonly keysList: string[] = [];
  private pointer = 0;

  constructor(options: {
    keys?: string[];
    maxFailuresBeforeCooldown?: number;
    cooldownPeriodMs?: number;
  } = {}) {
    const rawKeys: string[] = [];

    // 1. Chaves explícitas nas opções
    if (options.keys && options.keys.length > 0) {
      rawKeys.push(...options.keys);
    }

    // 2. Chaves na variável delimitada por vírgula E2B_API_KEYS
    if (process.env.E2B_API_KEYS) {
      const parts = process.env.E2B_API_KEYS.split(',').map((k) => k.trim()).filter(Boolean);
      rawKeys.push(...parts);
    }

    // 3. Chave primária E2B_API_KEY
    if (process.env.E2B_API_KEY) {
      rawKeys.push(process.env.E2B_API_KEY.trim());
    }

    // 4. Chave secundária E2B_API_KEY_2
    if (process.env.E2B_API_KEY_2) {
      rawKeys.push(process.env.E2B_API_KEY_2.trim());
    }

    // Deduplicação preservando a ordem
    const uniqueKeys = Array.from(new Set(rawKeys.filter((k) => k.length > 0)));

    this.config = E2BKeyPoolConfigSchema.parse({
      keys: uniqueKeys,
      maxFailuresBeforeCooldown: options.maxFailuresBeforeCooldown,
      cooldownPeriodMs: options.cooldownPeriodMs,
    });

    for (const k of this.config.keys) {
      const masked = this.maskKey(k);
      this.keysMap.set(k, {
        rawKey: k,
        maskedKey: masked,
        isHealthy: true,
        successCount: 0,
        failureCount: 0,
      });
      this.keysList.push(k);
    }
  }

  public get size(): number {
    return this.keysList.length;
  }

  public hasKeys(): boolean {
    return this.keysList.length > 0;
  }

  /**
   * Obtém a próxima chave saudável disponível em Round-Robin.
   */
  public getNextKey(): string | null {
    if (this.keysList.length === 0) return null;

    const now = Date.now();
    const total = this.keysList.length;

    // Percorre a lista a partir do ponteiro atual procurando uma chave utilizável
    for (let i = 0; i < total; i++) {
      const idx = (this.pointer + i) % total;
      const key = this.keysList[idx];
      const record = this.keysMap.get(key)!;

      // Se estava em cooldown e o tempo expirou, restabelece como saudável
      if (!record.isHealthy && record.cooldownUntil && now >= record.cooldownUntil) {
        record.isHealthy = true;
        record.cooldownUntil = undefined;
        record.failureCount = 0;
      }

      if (record.isHealthy) {
        this.pointer = (idx + 1) % total;
        record.lastUsedAt = now;
        return key;
      }
    }

    // Se todas estiverem em cooldown, usa a primeira em fallback de emergência
    const fallbackKey = this.keysList[this.pointer % total];
    this.pointer = (this.pointer + 1) % total;
    return fallbackKey;
  }

  /**
   * Executa uma função com tentativa e failover automático entre chaves do pool.
   */
  public async executeWithFailover<T>(
    operation: (apiKey: string) => Promise<T>,
    options: { maxRetries?: number } = {}
  ): Promise<T> {
    if (this.keysList.length === 0) {
      throw new Error('E2BKeyPool vazio: nenhuma API key configurada no pool.');
    }

    const maxAttempts = options.maxRetries ?? Math.max(1, this.keysList.length);
    const errors: Array<{ keyMasked: string; error: string }> = [];

    for (let attempt = 0; attempt < maxAttempts; attempt++) {
      const key = this.getNextKey();
      if (!key) break;

      const record = this.keysMap.get(key)!;

      try {
        const result = await operation(key);
        this.recordSuccess(key);
        return result;
      } catch (err: unknown) {
        const errorMsg = err instanceof Error ? err.message : String(err);
        this.recordFailure(key, errorMsg);
        errors.push({ keyMasked: record.maskedKey, error: errorMsg });

        // Se ainda houver tentativas, continua para a próxima chave
      }
    }

    const errorDetails = errors.map((e) => `[${e.keyMasked}]: ${e.error}`).join(' | ');
    throw new Error(`E2BKeyPool esgotou todas as tentativas de failover (${maxAttempts} tentativas). Detalhes: ${errorDetails}`);
  }

  public recordSuccess(key: string): void {
    const record = this.keysMap.get(key);
    if (!record) return;

    record.successCount++;
    record.failureCount = 0;
    record.isHealthy = true;
    record.cooldownUntil = undefined;
  }

  public recordFailure(key: string, error: string): void {
    const record = this.keysMap.get(key);
    if (!record) return;

    record.failureCount++;
    record.lastError = error;

    if (record.failureCount >= this.config.maxFailuresBeforeCooldown) {
      record.isHealthy = false;
      record.cooldownUntil = Date.now() + this.config.cooldownPeriodMs;
    }
  }

  public getPoolStats(): KeyPoolStats {
    let healthyCount = 0;
    let totalExecs = 0;
    let totalFails = 0;
    const keysStatuses: KeyHealthStatus[] = [];

    for (const record of this.keysMap.values()) {
      if (record.isHealthy) healthyCount++;
      totalExecs += record.successCount + record.failureCount;
      totalFails += record.failureCount;

      keysStatuses.push({
        maskedKey: record.maskedKey,
        isHealthy: record.isHealthy,
        successCount: record.successCount,
        failureCount: record.failureCount,
        lastUsedAt: record.lastUsedAt,
        lastError: record.lastError,
      });
    }

    return KeyPoolStatsSchema.parse({
      totalKeys: this.keysList.length,
      healthyKeys: healthyCount,
      currentIndex: this.pointer,
      totalExecutions: totalExecs,
      totalFailures: totalFails,
      keys: keysStatuses,
    });
  }

  public maskKey(key: string): string {
    if (key.length <= 12) return '****';
    const prefix = key.slice(0, 8);
    const suffix = key.slice(-4);
    return `${prefix}****${suffix}`;
  }
}
