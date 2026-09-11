/**
 * Multi-provider LLM router.
 *
 * Routing is a constrained optimization evaluated per request, entirely in
 * memory. See SYSTEM_DESIGN.md §7 for the derivation.
 *
 * Two phases, in this order and for a reason:
 *
 *   1. FEASIBILITY  - eliminate providers that cannot serve the request at all.
 *   2. OPTIMALITY   - score the survivors on normalized latency, cost, quality.
 *
 * Scoring before filtering would produce a high-scoring provider that then
 * fails the request, which is strictly worse than never considering it.
 */

export type Capability =
  | 'streaming'
  | 'tool_use'
  | 'vision'
  | 'json_mode'
  | 'long_context';

export interface ProviderProfile {
  name: string;
  model: string;
  capabilities: ReadonlySet<Capability>;
  contextWindow: number;
  /** USD per million tokens. */
  pricing: { inputPerMillion: number; outputPerMillion: number };
  /**
   * Operator-assigned quality prior in [0,1]. This is a judgement, not a
   * measurement, and is labelled as such: it exists so an operator can express
   * "this model is better at synthesis" without pretending it came from a
   * benchmark. Replace with measured eval scores when available.
   */
  qualityPrior: number;
}

export interface ProviderHealth {
  /** Derived from a rolling window, not a cumulative counter. See §7.3. */
  circuitState: 'CLOSED' | 'OPEN' | 'HALF_OPEN';
  /** Rolling P95 latency in ms. Null when no observations yet. */
  latencyP95: number | null;
  /** Remaining requests in the current rate-limit window, if known. */
  rateLimitRemaining: number | null;
}

export interface RoutingRequest {
  requiredCapabilities: ReadonlySet<Capability>;
  /** Conservative upper bound on prompt tokens. */
  estimatedInputTokens: number;
  estimatedOutputTokens: number;
  /** Hard ceiling. A provider whose expected cost exceeds this is infeasible. */
  maxCostUSD?: number;
  /** Hard ceiling on observed P95. Providers above it are infeasible. */
  maxLatencyMsP95?: number;
}

export interface RoutingWeights {
  latency: number;
  cost: number;
  quality: number;
}

export interface ScoredProvider {
  profile: ProviderProfile;
  score: number;
  components: {
    normalizedLatency: number;
    normalizedCost: number;
    quality: number;
  };
  estimatedCostUSD: number;
}

export interface RejectedProvider {
  name: string;
  reason: InfeasibilityReason;
  detail: string;
}

export type InfeasibilityReason =
  | 'CIRCUIT_OPEN'
  | 'MISSING_CAPABILITY'
  | 'CONTEXT_TOO_SMALL'
  | 'RATE_LIMITED'
  | 'COST_CEILING'
  | 'LATENCY_CEILING';

export type RoutingDecision =
  | {
      ok: true;
      selected: ScoredProvider;
      /** Ordered remainder, usable as a fallback chain. */
      alternatives: ScoredProvider[];
      rejected: RejectedProvider[];
      /** Human-readable justification, emitted as a trace attribute. */
      rationale: string;
    }
  | {
      ok: false;
      failure: {
        code: 'NO_FEASIBLE_PROVIDER';
        message: string;
        /** Every candidate and why it was excluded. Diagnosing this without
         *  per-provider reasons is guesswork. */
        rejected: RejectedProvider[];
      };
    };

const DEFAULT_WEIGHTS: RoutingWeights = { latency: 0.3, cost: 0.4, quality: 0.3 };

/**
 * Assumed P95 for a provider with no observations yet.
 *
 * Choosing 0 would make an unobserved provider look infinitely fast and win
 * every latency comparison, which is the opposite of the truth: we know nothing
 * about it. A pessimistic default means a new provider must earn its ranking
 * through observed performance.
 */
const UNOBSERVED_LATENCY_MS = 5_000;

export class ProviderRouter {
  private readonly weights: RoutingWeights;

  constructor(
    private readonly providers: readonly ProviderProfile[],
    private readonly healthOf: (name: string) => ProviderHealth,
    weights: Partial<RoutingWeights> = {},
  ) {
    if (providers.length === 0) {
      throw new Error('ProviderRouter requires at least one provider profile');
    }

    this.weights = this.normalizeWeights({ ...DEFAULT_WEIGHTS, ...weights });
    this.assertUniqueNames(providers);
  }

  route(request: RoutingRequest): RoutingDecision {
    const { feasible, rejected } = this.partitionByFeasibility(request);

    if (feasible.length === 0) {
      return {
        ok: false,
        failure: {
          code: 'NO_FEASIBLE_PROVIDER',
          message:
            `No provider can serve this request. ${rejected.length} candidate(s) ` +
            `excluded. See rejected[] for per-provider reasons.`,
          rejected,
        },
      };
    }

    const scored = this.scoreAll(feasible, request).sort((a, b) => b.score - a.score);
    const selected = scored[0]!;

    return {
      ok: true,
      selected,
      alternatives: scored.slice(1),
      rejected,
      rationale: this.explain(selected, scored),
    };
  }

  /**
   * Feasibility filter. Every exclusion carries a machine-readable reason,
   * because "no provider available" without a reason is undiagnosable at 3 AM.
   */
  private partitionByFeasibility(request: RoutingRequest): {
    feasible: ProviderProfile[];
    rejected: RejectedProvider[];
  } {
    const feasible: ProviderProfile[] = [];
    const rejected: RejectedProvider[] = [];

    for (const profile of this.providers) {
      const health = this.healthOf(profile.name);

      // OPEN means failure is already established. Issuing the request would
      // produce a user-facing error we can predict, so we do not issue it.
      // HALF_OPEN is feasible: that is the state whose purpose is probing.
      if (health.circuitState === 'OPEN') {
        rejected.push({
          name: profile.name,
          reason: 'CIRCUIT_OPEN',
          detail: 'Circuit is open; provider is failing above threshold',
        });
        continue;
      }

      const missing = [...request.requiredCapabilities].filter(
        (c) => !profile.capabilities.has(c),
      );
      if (missing.length > 0) {
        rejected.push({
          name: profile.name,
          reason: 'MISSING_CAPABILITY',
          detail: `Lacks: ${missing.join(', ')}`,
        });
        continue;
      }

      const requiredTokens = request.estimatedInputTokens + request.estimatedOutputTokens;
      if (profile.contextWindow < requiredTokens) {
        rejected.push({
          name: profile.name,
          reason: 'CONTEXT_TOO_SMALL',
          detail: `Needs ${requiredTokens} tokens, window is ${profile.contextWindow}`,
        });
        continue;
      }

      // Only excluded when the remaining quota is known to be exhausted.
      // A null value means unknown, and unknown is not the same as zero.
      if (health.rateLimitRemaining !== null && health.rateLimitRemaining <= 0) {
        rejected.push({
          name: profile.name,
          reason: 'RATE_LIMITED',
          detail: 'Rate limit window exhausted',
        });
        continue;
      }

      const estimatedCost = this.estimateCost(profile, request);
      if (request.maxCostUSD !== undefined && estimatedCost > request.maxCostUSD) {
        rejected.push({
          name: profile.name,
          reason: 'COST_CEILING',
          detail: `Estimated $${estimatedCost.toFixed(4)} exceeds ceiling $${request.maxCostUSD.toFixed(4)}`,
        });
        continue;
      }

      if (
        request.maxLatencyMsP95 !== undefined &&
        health.latencyP95 !== null &&
        health.latencyP95 > request.maxLatencyMsP95
      ) {
        rejected.push({
          name: profile.name,
          reason: 'LATENCY_CEILING',
          detail: `P95 ${health.latencyP95}ms exceeds ceiling ${request.maxLatencyMsP95}ms`,
        });
        continue;
      }

      feasible.push(profile);
    }

    return { feasible, rejected };
  }

  /**
   * Min-max normalize each dimension to [0,1], then apply weights.
   *
   * Normalization is not cosmetic. Latency is 10^2..10^4 ms and cost is
   * 10^0..10^2 USD per million tokens. Summing raw values lets latency dominate
   * purely through unit scale, making the configured weights meaningless.
   */
  private scoreAll(feasible: ProviderProfile[], request: RoutingRequest): ScoredProvider[] {
    const latencies = feasible.map((p) => this.latencyOf(p));
    const costs = feasible.map((p) => this.estimateCost(p, request));

    const minLatency = Math.min(...latencies);
    const maxLatency = Math.max(...latencies);
    const minCost = Math.min(...costs);
    const maxCost = Math.max(...costs);

    return feasible.map((profile, index) => {
      // Both dimensions are "lower is better", so invert after normalizing.
      const normalizedLatency = this.invertedNormalize(latencies[index]!, minLatency, maxLatency);
      const normalizedCost = this.invertedNormalize(costs[index]!, minCost, maxCost);
      const quality = this.clamp01(profile.qualityPrior);

      const score =
        this.weights.latency * normalizedLatency +
        this.weights.cost * normalizedCost +
        this.weights.quality * quality;

      return {
        profile,
        score,
        components: { normalizedLatency, normalizedCost, quality },
        estimatedCostUSD: costs[index]!,
      };
    });
  }

  /**
   * Normalize to [0,1] and invert, so higher output means better.
   *
   * Degenerate case handled explicitly: when max === min every candidate is
   * equal on this dimension. Dividing by zero would yield NaN, and NaN silently
   * poisons every downstream comparison because all NaN comparisons are false,
   * which would make sort order arbitrary. Returning 1.0 keeps the dimension
   * neutral instead.
   */
  private invertedNormalize(value: number, min: number, max: number): number {
    if (max === min) return 1;
    return this.clamp01(1 - (value - min) / (max - min));
  }

  private estimateCost(profile: ProviderProfile, request: RoutingRequest): number {
    return (
      (request.estimatedInputTokens / 1_000_000) * profile.pricing.inputPerMillion +
      (request.estimatedOutputTokens / 1_000_000) * profile.pricing.outputPerMillion
    );
  }

  private latencyOf(profile: ProviderProfile): number {
    return this.healthOf(profile.name).latencyP95 ?? UNOBSERVED_LATENCY_MS;
  }

  /**
   * Emitted as a trace attribute so "why did this go to the fallback?" is
   * answerable from the trace alone, without re-deriving the decision.
   */
  private explain(selected: ScoredProvider, all: ScoredProvider[]): string {
    const { components: c, profile } = selected;

    const dominant = (
      [
        ['cost', this.weights.cost * c.normalizedCost],
        ['latency', this.weights.latency * c.normalizedLatency],
        ['quality', this.weights.quality * c.quality],
      ] as const
    ).reduce((best, current) => (current[1] > best[1] ? current : best));

    const margin =
      all.length > 1 ? selected.score - all[1]!.score : Number.POSITIVE_INFINITY;

    const marginText = Number.isFinite(margin)
      ? `margin over runner-up ${margin.toFixed(3)}`
      : 'only feasible candidate';

    return (
      `Selected ${profile.name}/${profile.model} (score ${selected.score.toFixed(3)}, ` +
      `dominant factor: ${dominant[0]}, ${marginText}, ` +
      `est. $${selected.estimatedCostUSD.toFixed(6)})`
    );
  }

  /**
   * Weights are normalized to sum to 1 rather than rejected when they do not.
   * Rejecting {latency: 3, cost: 4, quality: 3} would be pedantic: the operator
   * clearly meant a 3:4:3 ratio, and honouring the intent is better than a
   * config error over arithmetic we can do ourselves.
   */
  private normalizeWeights(weights: RoutingWeights): RoutingWeights {
    const sum = weights.latency + weights.cost + weights.quality;

    if (sum <= 0) {
      throw new Error(
        'Routing weights must sum to a positive value. All-zero weights would ' +
        'make every provider score identically, reducing routing to array order.',
      );
    }

    return {
      latency: weights.latency / sum,
      cost: weights.cost / sum,
      quality: weights.quality / sum,
    };
  }

  private assertUniqueNames(providers: readonly ProviderProfile[]): void {
    const seen = new Set<string>();
    for (const p of providers) {
      const key = `${p.name}/${p.model}`;
      if (seen.has(key)) {
        throw new Error(
          `Duplicate provider profile "${key}". Health is looked up by name, so ` +
          `duplicates make health attribution ambiguous.`,
        );
      }
      seen.add(key);
    }
  }

  private clamp01(value: number): number {
    if (Number.isNaN(value)) return 0;
    return Math.min(1, Math.max(0, value));
  }
}
