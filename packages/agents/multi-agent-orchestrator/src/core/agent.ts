import type { ZodTypeAny } from 'zod';
import type { CircuitBreaker } from './circuit-breaker.js';
import type { ProviderRegistry } from '../providers/registry.js';
import { SchemaGate, type SchemaGateConfig } from './schema-gate.js';

export interface AgentConfig {
  name: string;
  /** Format: "provider/model", e.g. "anthropic/claude-sonnet-4-20250514". */
  model: string;
  role: string;
  /**
   * When present, output is validated against this schema before being returned.
   * Validation runs through SchemaGate, so a malformed response is repaired with
   * the specific field errors rather than blindly retried.
   */
  outputSchema?: ZodTypeAny;
  /** Tuning for the validation and repair loop. */
  gate?: Partial<SchemaGateConfig>;
  circuitBreaker?: CircuitBreaker;
  dependsOn?: string[];
  /**
   * Retry policy for this agent's model call. Honoured by Agent itself, because
   * retry belongs adjacent to the call it protects.
   */
  retryPolicy?: RetryPolicy;
  onFailure?: 'retry' | 'fallback' | 'escalate';
  fallback?: (input: string, context: Record<string, unknown>, signal?: AbortSignal) => Promise<string>;
  temperature?: number;
  maxTokens?: number;
}

export interface RetryPolicy {
  maxAttempts: number;
  backoff: 'linear' | 'exponential' | 'fixed';
  initialDelay?: number;
}

export interface AgentResult {
  output: unknown;
  tokens: { input: number; output: number };
  metadata?: Record<string, unknown>;
}

export class AgentExecutionError extends Error {
  readonly code: 'NO_REGISTRY' | 'PROVIDER_FAILED' | 'SCHEMA_INVALID' | 'ABORTED';

  constructor(
    code: 'NO_REGISTRY' | 'PROVIDER_FAILED' | 'SCHEMA_INVALID' | 'ABORTED',
    message: string,
    readonly agentName: string,
    readonly detail?: unknown,
  ) {
    super(message);
    this.name = 'AgentExecutionError';
    this.code = code;
  }
}

export class Agent {
  readonly name: string;
  readonly model: string;
  readonly role: string;
  readonly outputSchema?: ZodTypeAny;
  readonly circuitBreaker?: CircuitBreaker | undefined;
  readonly dependsOn: string[];
  readonly retryPolicy: RetryPolicy;
  readonly onFailure: 'retry' | 'fallback' | 'escalate';
  readonly fallback?: (input: string, context: Record<string, unknown>, signal?: AbortSignal) => Promise<string>;

  private readonly temperature: number;
  private readonly maxTokens: number;
  private readonly gate?: SchemaGate<ZodTypeAny>;
  private registry?: ProviderRegistry | undefined;

  constructor(config: AgentConfig, registry?: ProviderRegistry) {
    this.name = config.name;
    this.model = config.model;
    this.role = config.role;
    this.circuitBreaker = config.circuitBreaker;
    this.dependsOn = config.dependsOn ?? [];
    this.retryPolicy = config.retryPolicy ?? { maxAttempts: 3, backoff: 'exponential' };
    this.onFailure = config.onFailure ?? 'retry';
    this.temperature = config.temperature ?? 0.1;
    this.maxTokens = config.maxTokens ?? 2048;
    this.registry = registry;

    // exactOptionalPropertyTypes is on, so an explicit undefined is not assignable
    // to an optional property. Conditional assignment rather than `?? undefined`.
    if (config.outputSchema) {
      this.outputSchema = config.outputSchema;
      this.gate = new SchemaGate(config.outputSchema, config.gate ?? {});
    }
    if (config.fallback) {
      this.fallback = config.fallback;
    }
  }

  /**
   * Attach a registry after construction.
   *
   * Exists so an orchestrator can inject its own registry into agents that were
   * declared without one, which keeps agent definitions free of wiring concerns.
   */
  attachRegistry(registry: ProviderRegistry): void {
    this.registry = registry;
  }

  get hasRegistry(): boolean {
    return this.registry !== undefined;
  }

  async execute(
    input: string,
    context: Record<string, unknown>,
    signal?: AbortSignal,
  ): Promise<AgentResult> {
    if (signal?.aborted) {
      throw new AgentExecutionError(
        'ABORTED',
        `Agent "${this.name}" execution was aborted before invocation started.`,
        this.name,
      );
    }

    const systemPrompt = this.buildSystemPrompt(context);
    const startTime = performance.now();

    const { content, usage, provider, attempts } = await this.callWithRetry(
      systemPrompt,
      input,
      signal,
    );

    let output: unknown = content;
    let repairAttempts = 0;

    if (this.gate) {
      // Repair re-calls the model with the validation errors appended. Repair
      // budget is tracked separately from transport retry, because malformed
      // output and a 503 fail for unrelated reasons and a shared budget lets one
      // starve the other.
      const outcome = await this.gate.validate(content, async (repairPrompt) => {
        if (signal?.aborted) {
          throw new AgentExecutionError(
            'ABORTED',
            `Agent "${this.name}" repair loop aborted.`,
            this.name,
          );
        }
        const repaired = await this.callModel(
          systemPrompt,
          `${input}\n\n${repairPrompt}`,
          signal,
        );
        return repaired.content;
      });

      if (!outcome.ok) {
        throw new AgentExecutionError(
          'SCHEMA_INVALID',
          `Agent "${this.name}" produced output that failed schema validation after ` +
            `${outcome.failure.repairAttempts} repair attempt(s)`,
          this.name,
          outcome.failure.issues,
        );
      }

      output = outcome.value;
      repairAttempts = outcome.repairAttempts;
    }

    return {
      output,
      tokens: { input: usage.promptTokens, output: usage.completionTokens },
      metadata: {
        model: this.model,
        provider,
        duration: performance.now() - startTime,
        temperature: this.temperature,
        attempts,
        repairAttempts,
        validated: this.gate !== undefined,
      },
    };
  }

  /**
   * Model call with the agent's declared retry policy applied.
   *
   * Backoff carries full jitter: without it, concurrent agents retry after an
   * identical delay and recreate the load spike that caused the failure.
   */
  private async callWithRetry(
    systemPrompt: string,
    userInput: string,
    signal?: AbortSignal,
  ): Promise<{
    content: string;
    usage: { promptTokens: number; completionTokens: number };
    provider: string;
    attempts: number;
  }> {
    const maxAttempts = Math.max(1, this.retryPolicy.maxAttempts);
    let lastError: unknown;

    for (let attempt = 1; attempt <= maxAttempts; attempt++) {
      if (signal?.aborted) {
        throw new AgentExecutionError(
          'ABORTED',
          `Agent "${this.name}" execution aborted at attempt ${attempt}.`,
          this.name,
        );
      }

      try {
        const result = await this.callModel(systemPrompt, userInput, signal);
        return { ...result, attempts: attempt };
      } catch (error) {
        lastError = error;

        // A missing registry is a configuration error. Retrying cannot fix it and
        // only delays the report. Aborts are also non-retryable.
        if (error instanceof AgentExecutionError && (error.code === 'NO_REGISTRY' || error.code === 'ABORTED')) {
          throw error;
        }

        if (signal?.aborted) {
          throw new AgentExecutionError(
            'ABORTED',
            `Agent "${this.name}" aborted during model call.`,
            this.name,
            error,
          );
        }

        if (attempt >= maxAttempts) break;
        await this.sleep(this.backoffDelay(attempt), signal);
      }
    }

    throw new AgentExecutionError(
      'PROVIDER_FAILED',
      `Agent "${this.name}" failed after ${maxAttempts} attempt(s): ` +
        `${lastError instanceof Error ? lastError.message : String(lastError)}`,
      this.name,
      lastError,
    );
  }

  private async callModel(
    systemPrompt: string,
    userInput: string,
    signal?: AbortSignal,
  ): Promise<{
    content: string;
    usage: { promptTokens: number; completionTokens: number };
    provider: string;
  }> {
    if (!this.registry) {
      throw new AgentExecutionError(
        'NO_REGISTRY',
        `Agent "${this.name}" has no ProviderRegistry. Pass one to the Agent ` +
          'constructor or call attachRegistry(). Credentials are read from the ' +
          'environment by the provider adapters, never from agent config.',
        this.name,
      );
    }

    const result = await this.registry.execute(
      this.model,
      [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userInput },
      ],
      {
        temperature: this.temperature,
        maxTokens: this.maxTokens,
        // JSON mode only when a schema exists to validate against. Requesting it
        // without a schema constrains the model for no benefit.
        jsonMode: this.outputSchema !== undefined,
        ...(signal !== undefined ? { signal } : {}),
      },
    );

    return {
      content: result.content,
      usage: result.usage,
      provider: result.provider,
    };
  }

  private backoffDelay(attempt: number): number {
    const base = this.retryPolicy.initialDelay ?? 500;

    let delay: number;
    switch (this.retryPolicy.backoff) {
      case 'fixed':
        delay = base;
        break;
      case 'linear':
        delay = base * attempt;
        break;
      case 'exponential':
        delay = base * 2 ** (attempt - 1);
        break;
    }

    const capped = Math.min(delay, 30_000);
    return Math.random() * capped;
  }

  private buildSystemPrompt(context: Record<string, unknown>): string {
    const contextStr = Object.entries(context)
      .map(([key, value]) => `[${key}]: ${JSON.stringify(value)}`)
      .join('\n');

    return [
      `You are an AI agent with the following role: ${this.role}`,
      '',
      'CONSTRAINTS:',
      '- Respond ONLY with the requested output format.',
      '- Do not include explanations unless explicitly part of the schema.',
      '- If uncertain, indicate low confidence rather than hallucinating.',
      '',
      contextStr ? `CONTEXT FROM PREVIOUS AGENTS:\n${contextStr}` : '',
    ]
      .filter(Boolean)
      .join('\n');
  }

  private sleep(ms: number, signal?: AbortSignal): Promise<void> {
    return new Promise((resolve, reject) => {
      if (signal?.aborted) {
        return reject(new AgentExecutionError('ABORTED', 'Sleep cancelled by abort signal.', this.name));
      }

      const timer = setTimeout(resolve, ms);

      if (signal) {
        signal.addEventListener(
          'abort',
          () => {
            clearTimeout(timer);
            reject(new AgentExecutionError('ABORTED', 'Sleep cancelled by abort signal.', this.name));
          },
          { once: true },
        );
      }
    });
  }
}
