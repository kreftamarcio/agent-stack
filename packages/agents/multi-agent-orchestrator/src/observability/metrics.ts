/**
 * Metrics Collector
 *
 * Collects and aggregates operational metrics from orchestrator runs:
 * - Token consumption (per agent, per provider, cumulative)
 * - Latency percentiles (p50, p95, p99)
 * - Cost estimation (based on provider pricing)
 * - Circuit breaker state changes
 * - Retry counts and failure rates
 *
 * Design decision: Metrics are stored in-memory with configurable
 * retention (default: last 1000 runs). For persistent metrics,
 * subscribe to events and pipe to your APM (DataDog, Prometheus, etc.)
 */

export interface MetricPoint {
  timestamp: number;
  runId: string;
  agentName: string;
  provider: string;
  model: string;
  tokens: { input: number; output: number };
  latencyMs: number;
  success: boolean;
  retries: number;
  estimatedCost: number;
}

export interface AggregatedMetrics {
  totalRuns: number;
  totalTokens: { input: number; output: number; total: number };
  totalCost: number;
  averageLatencyMs: number;
  p50LatencyMs: number;
  p95LatencyMs: number;
  p99LatencyMs: number;
  successRate: number;
  totalRetries: number;
  byAgent: Map<string, AgentMetrics>;
  byProvider: Map<string, ProviderMetrics>;
}

export interface AgentMetrics {
  name: string;
  invocations: number;
  averageLatencyMs: number;
  successRate: number;
  totalTokens: number;
  totalCost: number;
}

export interface ProviderMetrics {
  name: string;
  requests: number;
  totalTokens: { input: number; output: number };
  totalCost: number;
  averageLatencyMs: number;
  errorRate: number;
}

// Pricing per 1M tokens (input / output) as of 2026
const PRICING: Record<string, { input: number; output: number }> = {
  'groq/llama-3.1-8b-instant': { input: 0.05, output: 0.08 },
  'groq/llama-3.1-70b-versatile': { input: 0.59, output: 0.79 },
  'openai/gpt-4o': { input: 2.50, output: 10.00 },
  'openai/gpt-4o-mini': { input: 0.15, output: 0.60 },
  'anthropic/claude-sonnet-4-20250514': { input: 3.00, output: 15.00 },
  'anthropic/claude-3-5-haiku-20241022': { input: 0.80, output: 4.00 },
};

export class MetricsCollector {
  private points: MetricPoint[] = [];
  private readonly maxRetention: number;

  constructor(options: { maxRetention?: number } = {}) {
    this.maxRetention = options.maxRetention ?? 1000;
  }

  record(point: Omit<MetricPoint, 'estimatedCost'>): void {
    const cost = this.estimateCost(
      `${point.provider}/${point.model}`,
      point.tokens
    );

    this.points.push({ ...point, estimatedCost: cost });

    // Evict oldest points if over retention limit
    while (this.points.length > this.maxRetention) {
      this.points.shift();
    }
  }

  aggregate(since?: number): AggregatedMetrics {
    const filtered = since
      ? this.points.filter((p) => p.timestamp >= since)
      : this.points;

    if (filtered.length === 0) {
      return this.emptyMetrics();
    }

    const latencies = filtered.map((p) => p.latencyMs).sort((a, b) => a - b);
    const successCount = filtered.filter((p) => p.success).length;

    const byAgent = new Map<string, AgentMetrics>();
    const byProvider = new Map<string, ProviderMetrics>();

    let totalInput = 0;
    let totalOutput = 0;
    let totalCost = 0;
    let totalRetries = 0;

    for (const point of filtered) {
      totalInput += point.tokens.input;
      totalOutput += point.tokens.output;
      totalCost += point.estimatedCost;
      totalRetries += point.retries;

      // Aggregate by agent
      const agent = byAgent.get(point.agentName) ?? {
        name: point.agentName,
        invocations: 0,
        averageLatencyMs: 0,
        successRate: 0,
        totalTokens: 0,
        totalCost: 0,
      };
      agent.invocations++;
      agent.totalTokens += point.tokens.input + point.tokens.output;
      agent.totalCost += point.estimatedCost;
      byAgent.set(point.agentName, agent);

      // Aggregate by provider
      const providerKey = point.provider;
      const provider = byProvider.get(providerKey) ?? {
        name: providerKey,
        requests: 0,
        totalTokens: { input: 0, output: 0 },
        totalCost: 0,
        averageLatencyMs: 0,
        errorRate: 0,
      };
      provider.requests++;
      provider.totalTokens.input += point.tokens.input;
      provider.totalTokens.output += point.tokens.output;
      provider.totalCost += point.estimatedCost;
      byProvider.set(providerKey, provider);
    }

    // Calculate averages and rates
    for (const agent of byAgent.values()) {
      const agentPoints = filtered.filter((p) => p.agentName === agent.name);
      agent.averageLatencyMs =
        agentPoints.reduce((sum, p) => sum + p.latencyMs, 0) / agentPoints.length;
      agent.successRate =
        agentPoints.filter((p) => p.success).length / agentPoints.length;
    }

    for (const provider of byProvider.values()) {
      const providerPoints = filtered.filter((p) => p.provider === provider.name);
      provider.averageLatencyMs =
        providerPoints.reduce((sum, p) => sum + p.latencyMs, 0) / providerPoints.length;
      provider.errorRate =
        providerPoints.filter((p) => !p.success).length / providerPoints.length;
    }

    return {
      totalRuns: new Set(filtered.map((p) => p.runId)).size,
      totalTokens: {
        input: totalInput,
        output: totalOutput,
        total: totalInput + totalOutput,
      },
      totalCost,
      averageLatencyMs:
        latencies.reduce((a, b) => a + b, 0) / latencies.length,
      p50LatencyMs: this.percentile(latencies, 50),
      p95LatencyMs: this.percentile(latencies, 95),
      p99LatencyMs: this.percentile(latencies, 99),
      successRate: successCount / filtered.length,
      totalRetries,
      byAgent,
      byProvider,
    };
  }

  reset(): void {
    this.points = [];
  }

  get size(): number {
    return this.points.length;
  }

  private estimateCost(
    modelKey: string,
    tokens: { input: number; output: number }
  ): number {
    const pricing = PRICING[modelKey];
    if (!pricing) return 0;

    return (
      (tokens.input / 1_000_000) * pricing.input +
      (tokens.output / 1_000_000) * pricing.output
    );
  }

  private percentile(sorted: number[], p: number): number {
    const index = Math.ceil((p / 100) * sorted.length) - 1;
    return sorted[Math.max(0, index)];
  }

  private emptyMetrics(): AggregatedMetrics {
    return {
      totalRuns: 0,
      totalTokens: { input: 0, output: 0, total: 0 },
      totalCost: 0,
      averageLatencyMs: 0,
      p50LatencyMs: 0,
      p95LatencyMs: 0,
      p99LatencyMs: 0,
      successRate: 1,
      totalRetries: 0,
      byAgent: new Map(),
      byProvider: new Map(),
    };
  }
}
