/**
 * Provider Registry
 *
 * Maps model strings ("anthropic/claude-sonnet-4-20250514") to provider adapters.
 * This is the boundary between Agent and a vendor SDK: Agent knows model strings,
 * adapters know HTTP, and neither knows the other.
 *
 * Health is delegated to CircuitBreaker rather than tracked here. An earlier
 * version counted consecutive failures locally and flipped a boolean, which had two
 * defects: a resolved incident kept influencing routing forever, and once a provider
 * was marked unhealthy nothing probed it again. Reusing the breaker gives
 * rolling-window counting and a half-open recovery probe for free.
 *
 * Design decision: one registry per orchestrator, not a global singleton. Multiple
 * orchestrators with different provider configurations can coexist in one process,
 * which matters for tests, multi-tenant deployments, and A/B comparisons.
 */

import { CircuitBreaker } from '../core/circuit-breaker.js';
import type { GroqConfig } from './groq.js';
import type { OpenAIConfig } from './openai.js';
import type { AnthropicConfig } from './anthropic.js';

export type ProviderName = 'groq' | 'openai' | 'anthropic' | string;

export interface ChatMessage {
  role: 'system' | 'user' | 'assistant';
  content: string;
}

export interface CompletionOptions {
  temperature?: number;
  maxTokens?: number;
  jsonMode?: boolean;
  signal?: AbortSignal;
}

export interface CompletionUsage {
  promptTokens: number;
  completionTokens: number;
}

export interface ProviderInstance {
  complete(
    model: string,
    messages: ChatMessage[],
    options?: CompletionOptions,
  ): Promise<{ content: string; usage: CompletionUsage }>;
}

export interface ProviderHealth {
  name: ProviderName;
  /** Derived from the breaker state. false only while the circuit is open. */
  healthy: boolean;
  state: 'closed' | 'open' | 'half-open';
  /** Failures inside the rolling window, not since process start. */
  failuresInWindow: number;
  /** Rolling P95 in ms, or null when there are no observations yet. */
  latencyP95: number | null;
  /** Milliseconds until a recovery probe is permitted. Zero unless open. */
  retryAfterMs: number;
  lastError?: string;
  lastCheck: number;
}

export interface ProviderEntry {
  name: ProviderName;
  instance: ProviderInstance;
  breaker: CircuitBreaker;
  fallback?: ProviderName;
  models: string[];
  latencies: number[];
  lastError?: string;
  lastCheck: number;
}

export interface RegistryConfig {
  providers: {
    groq?: GroqConfig;
    openai?: OpenAIConfig;
    anthropic?: AnthropicConfig;
  };
  fallbacks?: Record<ProviderName, ProviderName>;
  /** Breaker tuning applied to every provider. */
  breaker?: {
    threshold?: number;
    resetTimeout?: number;
    monitorWindow?: number;
  };
  /** Emitted when a call is routed away from its primary provider. */
  onFallback?: (event: { from: ProviderName; to: ProviderName; reason: string }) => void;
}

const MAX_LATENCY_SAMPLES = 100;

export class ProviderRegistry {
  private readonly providers = new Map<ProviderName, ProviderEntry>();
  private readonly fallbacks = new Map<ProviderName, ProviderName>();
  private readonly onFallback?: RegistryConfig['onFallback'];

  constructor(config: RegistryConfig) {
    if (config.onFallback) {
      this.onFallback = config.onFallback;
    }

    if (config.fallbacks) {
      for (const [from, to] of Object.entries(config.fallbacks)) {
        if (from === to) {
          throw new Error(
            `Provider "${from}" lists itself as its own fallback, which cannot help: ` +
              'if the primary is failing, so is the fallback.',
          );
        }
        this.fallbacks.set(from, to);
      }

      this.assertNoFallbackCycle();
    }

    if (config.providers.groq) {
      this.register('groq', this.groqAdapter(config.providers.groq), config, [
        'llama-3.1-8b-instant',
        'llama-3.1-70b-versatile',
        'llama-3.3-70b-versatile',
        'mixtral-8x7b-32768',
      ]);
    }

    if (config.providers.openai) {
      this.register('openai', this.openAIAdapter(config.providers.openai), config, [
        'gpt-4o',
        'gpt-4o-mini',
        'gpt-4-turbo',
        'o1',
        'o1-mini',
      ]);
    }

    if (config.providers.anthropic) {
      this.register(
        'anthropic',
        this.anthropicAdapter(config.providers.anthropic),
        config,
        [
          'claude-sonnet-4-20250514',
          'claude-haiku-4-20250514',
          'claude-3-5-haiku-20241022',
        ],
      );
    }

    if (this.providers.size === 0) {
      throw new Error(
        'ProviderRegistry was constructed with no providers. At least one must be ' +
          'configured, or every agent execution will fail at call time.',
      );
    }
  }

  /**
   * Resolve a "provider/model" string and execute.
   *
   * Routing order:
   *   1. If the primary circuit is open, go straight to the fallback without
   *      issuing a request. The failure is already established, so spending a
   *      round trip to confirm it only adds latency.
   *   2. Otherwise call the primary. Half-open counts as callable: that state
   *      exists precisely to probe recovery.
   *   3. On failure, record it and try the fallback once.
   */
  async execute(
    modelString: string,
    messages: ChatMessage[],
    options?: CompletionOptions,
  ): Promise<{
    content: string;
    usage: CompletionUsage;
    provider: string;
    model: string;
    /** True when the primary was bypassed or failed. */
    usedFallback: boolean;
  }> {
    const { provider: providerName, model } = this.parseModelString(modelString);
    const entry = this.providers.get(providerName);

    if (!entry) {
      throw new Error(
        `Provider "${providerName}" is not registered. Available: ` +
          `${[...this.providers.keys()].join(', ') || '(none)'}. ` +
          'Add it to the ProviderRegistry config.',
      );
    }

    // Circuit open: skip the primary entirely. Reading isOpen also advances the
    // breaker to half-open once resetTimeout has elapsed, so recovery happens
    // without a background timer.
    if (entry.breaker.isOpen) {
      const fallback = this.resolveFallback(entry);

      if (!fallback) {
        throw new Error(
          `Provider "${providerName}" circuit is open (retry in ` +
            `${entry.breaker.retryAfterMs}ms) and no healthy fallback is configured.`,
        );
      }

      this.onFallback?.({
        from: providerName,
        to: fallback.name,
        reason: `circuit open, retry in ${entry.breaker.retryAfterMs}ms`,
      });

      const result = await this.callEntry(fallback, model, messages, options);
      return { ...result, provider: fallback.name, model, usedFallback: true };
    }

    try {
      const result = await this.callEntry(entry, model, messages, options);
      return { ...result, provider: providerName, model, usedFallback: false };
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      const fallback = this.resolveFallback(entry);

      if (!fallback) throw error;

      this.onFallback?.({ from: providerName, to: fallback.name, reason: message });

      try {
        const result = await this.callEntry(fallback, model, messages, options);
        return { ...result, provider: fallback.name, model, usedFallback: true };
      } catch (fallbackError) {
        // Surface the original failure, not the fallback's. The primary is what
        // the caller asked for, and its error is the more informative one.
        const fallbackMessage =
          fallbackError instanceof Error ? fallbackError.message : String(fallbackError);
        throw new Error(
          `Provider "${providerName}" failed (${message}) and fallback ` +
            `"${fallback.name}" also failed (${fallbackMessage})`,
        );
      }
    }
  }

  getHealth(): ProviderHealth[] {
    return [...this.providers.values()].map((entry) => {
      const snapshot = entry.breaker.snapshot();

      const health: ProviderHealth = {
        name: entry.name,
        healthy: snapshot.state !== 'open',
        state: snapshot.state,
        failuresInWindow: snapshot.failuresInWindow,
        latencyP95: this.latencyP95(entry),
        retryAfterMs: snapshot.retryAfterMs,
        lastCheck: entry.lastCheck,
      };

      if (entry.lastError !== undefined) {
        health.lastError = entry.lastError;
      }

      return health;
    });
  }

  supports(modelString: string): boolean {
    try {
      const { provider, model } = this.parseModelString(modelString);
      const entry = this.providers.get(provider);
      // Unknown model on a known provider is still supported: vendors ship models
      // faster than this list is updated, and refusing them would be worse than
      // letting the API reject an genuinely invalid one.
      return entry !== undefined && (entry.models.length === 0 || model.length > 0);
    } catch {
      return false;
    }
  }

  listModels(): Array<{ provider: string; model: string; healthy: boolean }> {
    const models: Array<{ provider: string; model: string; healthy: boolean }> = [];

    for (const entry of this.providers.values()) {
      const healthy = entry.breaker.currentState !== 'open';
      for (const model of entry.models) {
        models.push({ provider: entry.name, model: `${entry.name}/${model}`, healthy });
      }
    }

    return models;
  }

  /** Register a custom adapter, for a vendor with no built-in support. */
  registerCustom(
    name: ProviderName,
    instance: ProviderInstance,
    models: string[] = [],
    breakerConfig?: RegistryConfig['breaker'],
  ): void {
    this.providers.set(name, {
      name,
      instance,
      breaker: this.makeBreaker({ breaker: breakerConfig } as RegistryConfig),
      models,
      latencies: [],
      lastCheck: Date.now(),
      ...(this.fallbacks.get(name) !== undefined
        ? { fallback: this.fallbacks.get(name)! }
        : {}),
    });
  }

  private async callEntry(
    entry: ProviderEntry,
    model: string,
    messages: ChatMessage[],
    options?: CompletionOptions,
  ): Promise<{ content: string; usage: CompletionUsage }> {
    const startedAt = performance.now();

    try {
      const result = await entry.instance.complete(model, messages, options);

      const elapsed = performance.now() - startedAt;
      entry.latencies.push(elapsed);
      if (entry.latencies.length > MAX_LATENCY_SAMPLES) entry.latencies.shift();

      entry.breaker.recordSuccess();
      entry.lastCheck = Date.now();
      delete entry.lastError;

      return result;
    } catch (error) {
      entry.breaker.recordFailure();
      entry.lastCheck = Date.now();
      entry.lastError = error instanceof Error ? error.message : String(error);
      throw error;
    }
  }

  /** A fallback is only useful if its own circuit is not open. */
  private resolveFallback(entry: ProviderEntry): ProviderEntry | null {
    if (!entry.fallback) return null;

    const fallback = this.providers.get(entry.fallback);
    if (!fallback) return null;

    return fallback.breaker.isOpen ? null : fallback;
  }

  private register(
    name: ProviderName,
    instance: ProviderInstance,
    config: RegistryConfig,
    models: string[],
  ): void {
    const fallback = this.fallbacks.get(name);

    this.providers.set(name, {
      name,
      instance,
      breaker: this.makeBreaker(config),
      models,
      latencies: [],
      lastCheck: Date.now(),
      ...(fallback !== undefined ? { fallback } : {}),
    });
  }

  private makeBreaker(config: RegistryConfig): CircuitBreaker {
    const resetTimeout = config.breaker?.resetTimeout ?? 30_000;

    return new CircuitBreaker({
      threshold: config.breaker?.threshold ?? 5,
      resetTimeout,
      // The breaker rejects a window shorter than the reset timeout, so derive a
      // safe default rather than passing a constant that could violate it.
      monitorWindow: config.breaker?.monitorWindow ?? Math.max(60_000, resetTimeout * 2),
    });
  }

  private latencyP95(entry: ProviderEntry): number | null {
    if (entry.latencies.length === 0) return null;

    const sorted = [...entry.latencies].sort((a, b) => a - b);
    const index = Math.min(sorted.length - 1, Math.ceil(sorted.length * 0.95) - 1);
    return Math.round(sorted[Math.max(0, index)]!);
  }

  /**
   * A fallback cycle (a -> b -> a) would recurse until the stack blew, or worse,
   * silently ping-pong under load. Rejected at construction.
   */
  private assertNoFallbackCycle(): void {
    for (const start of this.fallbacks.keys()) {
      const seen = new Set<ProviderName>([start]);
      let current = this.fallbacks.get(start);

      while (current !== undefined) {
        if (seen.has(current)) {
          throw new Error(
            `Fallback cycle detected starting at "${start}": ` +
              `${[...seen, current].join(' -> ')}. No routing order satisfies it.`,
          );
        }
        seen.add(current);
        current = this.fallbacks.get(current);
      }
    }
  }

  private parseModelString(modelString: string): { provider: string; model: string } {
    const slashIndex = modelString.indexOf('/');

    if (slashIndex === -1) {
      throw new Error(
        `Invalid model string "${modelString}". Expected "provider/model", ` +
          'for example "anthropic/claude-sonnet-4-20250514".',
      );
    }

    const provider = modelString.slice(0, slashIndex);
    const model = modelString.slice(slashIndex + 1);

    if (provider.length === 0 || model.length === 0) {
      throw new Error(
        `Invalid model string "${modelString}". Both provider and model must be ` +
          'non-empty.',
      );
    }

    return { provider, model };
  }

  /**
   * Adapters memoise their provider instance.
   *
   * The previous implementation constructed a new provider inside every complete()
   * call. The dynamic import is cached after first use, but the constructor is not,
   * so that was per-request instantiation rather than lazy loading.
   */
  private groqAdapter(config: GroqConfig): ProviderInstance {
    let provider: { complete: GroqLike } | undefined;

    return {
      async complete(model, messages, options) {
        if (!provider) {
          const { GroqProvider } = await import('./groq.js');
          provider = new GroqProvider(config) as unknown as { complete: GroqLike };
        }

        const result = await provider.complete(model, messages, {
          ...(options?.temperature !== undefined
            ? { temperature: options.temperature }
            : {}),
          ...(options?.maxTokens !== undefined ? { maxTokens: options.maxTokens } : {}),
          ...(options?.jsonMode !== undefined ? { jsonMode: options.jsonMode } : {}),
          ...(options?.signal !== undefined ? { signal: options.signal } : {}),
        });

        return { content: result.content, usage: result.usage };
      },
    };
  }

  private openAIAdapter(config: OpenAIConfig): ProviderInstance {
    let provider: { complete: OpenAILike } | undefined;

    return {
      async complete(model, messages, options) {
        if (!provider) {
          const { OpenAIProvider } = await import('./openai.js');
          provider = new OpenAIProvider(config) as unknown as { complete: OpenAILike };
        }

        const result = await provider.complete(model, messages, {
          ...(options?.temperature !== undefined
            ? { temperature: options.temperature }
            : {}),
          ...(options?.maxTokens !== undefined ? { maxTokens: options.maxTokens } : {}),
          ...(options?.jsonMode !== undefined ? { jsonMode: options.jsonMode } : {}),
          ...(options?.signal !== undefined ? { signal: options.signal } : {}),
        });

        return { content: result.content ?? '', usage: result.usage };
      },
    };
  }

  /**
   * Anthropic takes the system prompt as a top-level field rather than a message,
   * so it is extracted here. Leaving it in the array would make Claude treat the
   * instructions as user content.
   */
  private anthropicAdapter(config: AnthropicConfig): ProviderInstance {
    let provider: { complete: AnthropicLike } | undefined;

    return {
      async complete(model, messages, options) {
        if (!provider) {
          const { AnthropicProvider } = await import('./anthropic.js');
          provider = new AnthropicProvider(config) as unknown as {
            complete: AnthropicLike;
          };
        }

        const system = messages.find((m) => m.role === 'system')?.content;
        const conversation = messages
          .filter((m) => m.role !== 'system')
          .map((m) => ({ role: m.role as 'user' | 'assistant', content: m.content }));

        const result = await provider.complete(model, conversation, {
          ...(system !== undefined ? { system } : {}),
          ...(options?.temperature !== undefined
            ? { temperature: options.temperature }
            : {}),
          ...(options?.maxTokens !== undefined ? { maxTokens: options.maxTokens } : {}),
          ...(options?.signal !== undefined ? { signal: options.signal } : {}),
        });

        return { content: result.content, usage: result.usage };
      },
    };
  }
}

/**
 * Structural signatures for the vendor adapters.
 *
 * Declared here rather than imported so the registry compiles without loading the
 * adapter modules, which is what makes the dynamic import meaningful. These replace
 * two `as any` casts that violated no-explicit-any and would have failed lint.
 */
type GroqLike = (
  model: string,
  messages: ChatMessage[],
  options: { temperature?: number; maxTokens?: number; jsonMode?: boolean; signal?: AbortSignal },
) => Promise<{ content: string; usage: CompletionUsage }>;

type OpenAILike = (
  model: string,
  messages: ChatMessage[],
  options: { temperature?: number; maxTokens?: number; jsonMode?: boolean; signal?: AbortSignal },
) => Promise<{ content: string | null; usage: CompletionUsage }>;

type AnthropicLike = (
  model: string,
  messages: Array<{ role: 'user' | 'assistant'; content: string }>,
  options: { system?: string; temperature?: number; maxTokens?: number; signal?: AbortSignal },
) => Promise<{ content: string; usage: CompletionUsage }>;
