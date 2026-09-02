/**
 * Per-inference cost attribution.
 *
 * Unlike a conventional service, marginal per-request cost here is not
 * approximately zero. Cost is a first-class resource that requires the same
 * treatment as memory: measured, attributed, and budgeted.
 *
 * This module answers three operational questions that a total spend figure
 * cannot:
 *
 *   1. Which agent role is consuming the budget?
 *   2. Is context growing quadratically in a sequential pipeline?
 *   3. What fraction of spend went to runs that ultimately failed?
 *
 * See SYSTEM_DESIGN.md §3.2 for the derivation of the quadratic growth problem.
 */

export interface InferenceRecord {
  runId: string;
  spanId: string;
  agentRole: string;
  provider: string;
  model: string;
  inputTokens: number;
  outputTokens: number;
  latencyMs: number;
  /** Zero-based position within the run, used for growth analysis. */
  stageIndex: number;
  /** Attempt number, 1-based. Values above 1 are retry or repair overhead. */
  attempt: number;
  outcome: 'ok' | 'schema_invalid' | 'grounding_failed' | 'judge_rejected' | 'provider_error';
}

export interface ModelPrice {
  inputPerMillion: number;
  outputPerMillion: number;
}

export interface CostBreakdown {
  inputUSD: number;
  outputUSD: number;
  totalUSD: number;
}

export interface RunCostReport {
  runId: string;
  total: CostBreakdown;
  inferenceCount: number;
  /** Spend on attempts beyond the first. Pure overhead. */
  retryOverheadUSD: number;
  /** Spend on runs that terminated in a failure. Waste, in the literal sense. */
  wastedUSD: number;
  byRole: Record<string, { costUSD: number; calls: number; shareOfRun: number }>;
  contextGrowth: ContextGrowthAnalysis;
  /** Ordered from most to least expensive. */
  hotspots: Array<{ agentRole: string; costUSD: number; shareOfRun: number }>;
}

export interface ContextGrowthAnalysis {
  /** Input tokens per stage, in execution order. */
  inputTokensByStage: number[];
  /**
   * Ratio of observed total input tokens to the linear baseline
   * (stage-0 input repeated for every stage).
   *
   * ~1.0 means context is not accumulating.
   * Rising well above 1.0 means each stage is paying for prior stages' output.
   */
  accumulationFactor: number;
  /** True when growth is closer to quadratic than to linear. */
  quadraticSuspected: boolean;
  /** Actionable diagnosis, or null when growth is healthy. */
  diagnosis: string | null;
}

/**
 * Pricing is injected, never hard-coded into logic.
 *
 * Vendor prices change by announcement. A stale registry produces confidently
 * wrong cost attribution, which is worse than no attribution because it gets
 * trusted. Callers are expected to reconcile against actual invoices.
 */
export class CostAttributor {
  constructor(private readonly pricing: Readonly<Record<string, Record<string, ModelPrice>>>) {}

  priceOf(provider: string, model: string): ModelPrice | null {
    return this.pricing[provider]?.[model] ?? null;
  }

  cost(record: InferenceRecord): CostBreakdown {
    const price = this.priceOf(record.provider, record.model);

    if (!price) {
      // Returning zero would silently understate spend and make budgets
      // unreliable. Surfacing NaN would poison arithmetic. Throwing forces the
      // registry to be complete, which is the actual fix.
      throw new UnknownPricingError(record.provider, record.model);
    }

    const inputUSD = (record.inputTokens / 1_000_000) * price.inputPerMillion;
    const outputUSD = (record.outputTokens / 1_000_000) * price.outputPerMillion;

    return {
      inputUSD: this.round(inputUSD),
      outputUSD: this.round(outputUSD),
      totalUSD: this.round(inputUSD + outputUSD),
    };
  }

  /**
   * Full attribution report for a single run.
   */
  analyzeRun(records: readonly InferenceRecord[]): RunCostReport {
    if (records.length === 0) {
      throw new Error('Cannot analyze a run with zero inference records');
    }

    const runId = records[0]!.runId;
    if (records.some((r) => r.runId !== runId)) {
      throw new Error(
        'analyzeRun received records from multiple runs. Cost attribution is ' +
        'per-run; mixing runs produces a meaningless aggregate.',
      );
    }

    const costs = records.map((r) => ({ record: r, cost: this.cost(r) }));

    const total = costs.reduce<CostBreakdown>(
      (acc, { cost }) => ({
        inputUSD: acc.inputUSD + cost.inputUSD,
        outputUSD: acc.outputUSD + cost.outputUSD,
        totalUSD: acc.totalUSD + cost.totalUSD,
      }),
      { inputUSD: 0, outputUSD: 0, totalUSD: 0 },
    );

    const retryOverheadUSD = costs
      .filter(({ record }) => record.attempt > 1)
      .reduce((sum, { cost }) => sum + cost.totalUSD, 0);

    const wastedUSD = costs
      .filter(({ record }) => record.outcome !== 'ok')
      .reduce((sum, { cost }) => sum + cost.totalUSD, 0);

    const byRole: RunCostReport['byRole'] = {};
    for (const { record, cost } of costs) {
      const entry = (byRole[record.agentRole] ??= { costUSD: 0, calls: 0, shareOfRun: 0 });
      entry.costUSD = this.round(entry.costUSD + cost.totalUSD);
      entry.calls += 1;
    }

    for (const entry of Object.values(byRole)) {
      entry.shareOfRun = total.totalUSD > 0 ? entry.costUSD / total.totalUSD : 0;
    }

    const hotspots = Object.entries(byRole)
      .map(([agentRole, e]) => ({ agentRole, costUSD: e.costUSD, shareOfRun: e.shareOfRun }))
      .sort((a, b) => b.costUSD - a.costUSD);

    return {
      runId,
      total: {
        inputUSD: this.round(total.inputUSD),
        outputUSD: this.round(total.outputUSD),
        totalUSD: this.round(total.totalUSD),
      },
      inferenceCount: records.length,
      retryOverheadUSD: this.round(retryOverheadUSD),
      wastedUSD: this.round(wastedUSD),
      byRole,
      contextGrowth: this.analyzeContextGrowth(records),
      hotspots,
    };
  }

  /**
   * Detect accumulating context in a sequential pipeline.
   *
   * When each stage appends its output to the context passed forward, stage k
   * pays for the accumulated output of stages 1..k-1. Total input tokens then
   * grow as O(n^2) in chain length rather than O(n).
   *
   * This is the most common and least visible cost defect in agent pipelines:
   * every individual call looks reasonable, and only the total is absurd.
   */
  private analyzeContextGrowth(records: readonly InferenceRecord[]): ContextGrowthAnalysis {
    // First attempt per stage only. Retries repeat the same input and would
    // inflate the growth signal without any context actually accumulating.
    const firstAttempts = [...records]
      .filter((r) => r.attempt === 1)
      .sort((a, b) => a.stageIndex - b.stageIndex);

    const inputTokensByStage = firstAttempts.map((r) => r.inputTokens);

    if (inputTokensByStage.length < 3) {
      return {
        inputTokensByStage,
        accumulationFactor: 1,
        quadraticSuspected: false,
        diagnosis: null, // Fewer than three stages cannot show a growth trend
      };
    }

    const baseline = inputTokensByStage[0]!;
    if (baseline === 0) {
      return {
        inputTokensByStage,
        accumulationFactor: 1,
        quadraticSuspected: false,
        diagnosis: null,
      };
    }

    const observedTotal = inputTokensByStage.reduce((a, b) => a + b, 0);
    const linearTotal = baseline * inputTokensByStage.length;
    const accumulationFactor = observedTotal / linearTotal;

    // Under pure accumulation, stage k input is roughly baseline * (k+1),
    // so the total is baseline * n(n+1)/2 and the factor approaches (n+1)/2.
    const quadraticFactor = (inputTokensByStage.length + 1) / 2;

    // Midpoint between flat (1.0) and fully quadratic. Above it, growth is
    // closer to quadratic than to linear.
    const threshold = 1 + (quadraticFactor - 1) * 0.5;
    const quadraticSuspected = accumulationFactor >= threshold;

    const last = inputTokensByStage[inputTokensByStage.length - 1]!;

    return {
      inputTokensByStage,
      accumulationFactor: this.round(accumulationFactor),
      quadraticSuspected,
      diagnosis: quadraticSuspected
        ? `Input tokens grow from ${baseline} at stage 0 to ${last} at stage ` +
          `${inputTokensByStage.length - 1} (accumulation factor ` +
          `${accumulationFactor.toFixed(2)}x vs. flat baseline). Each stage is ` +
          `paying for prior stages' output. Derive context per stage from the ` +
          `step log instead of forwarding an accreting blob, and prune or ` +
          `summarize before the next call.`
        : null,
    };
  }

  /**
   * Aggregate across runs, for a spend report over a period.
   */
  aggregate(reports: readonly RunCostReport[]): {
    totalUSD: number;
    runCount: number;
    meanCostPerRunUSD: number;
    /** p50/p95 matter more than the mean: cost distributions are long-tailed. */
    p50CostUSD: number;
    p95CostUSD: number;
    wastedUSD: number;
    wasteRatio: number;
    retryOverheadUSD: number;
    byRole: Record<string, { costUSD: number; shareOfTotal: number }>;
    runsWithQuadraticGrowth: string[];
  } {
    if (reports.length === 0) {
      throw new Error('Cannot aggregate zero reports');
    }

    const totalUSD = reports.reduce((s, r) => s + r.total.totalUSD, 0);
    const wastedUSD = reports.reduce((s, r) => s + r.wastedUSD, 0);
    const retryOverheadUSD = reports.reduce((s, r) => s + r.retryOverheadUSD, 0);

    const sortedCosts = reports.map((r) => r.total.totalUSD).sort((a, b) => a - b);

    const byRole: Record<string, { costUSD: number; shareOfTotal: number }> = {};
    for (const report of reports) {
      for (const [role, entry] of Object.entries(report.byRole)) {
        const acc = (byRole[role] ??= { costUSD: 0, shareOfTotal: 0 });
        acc.costUSD = this.round(acc.costUSD + entry.costUSD);
      }
    }
    for (const entry of Object.values(byRole)) {
      entry.shareOfTotal = totalUSD > 0 ? entry.costUSD / totalUSD : 0;
    }

    return {
      totalUSD: this.round(totalUSD),
      runCount: reports.length,
      meanCostPerRunUSD: this.round(totalUSD / reports.length),
      p50CostUSD: this.percentile(sortedCosts, 0.5),
      p95CostUSD: this.percentile(sortedCosts, 0.95),
      wastedUSD: this.round(wastedUSD),
      wasteRatio: totalUSD > 0 ? this.round(wastedUSD / totalUSD) : 0,
      retryOverheadUSD: this.round(retryOverheadUSD),
      byRole,
      runsWithQuadraticGrowth: reports
        .filter((r) => r.contextGrowth.quadraticSuspected)
        .map((r) => r.runId),
    };
  }

  private percentile(sorted: readonly number[], p: number): number {
    if (sorted.length === 0) return 0;

    const index = p * (sorted.length - 1);
    const lower = Math.floor(index);
    const upper = Math.ceil(index);

    if (lower === upper) return this.round(sorted[lower]!);

    const weight = index - lower;
    return this.round(sorted[lower]! * (1 - weight) + sorted[upper]! * weight);
  }

  /** Six decimal places: per-call costs are frequently below one cent. */
  private round(value: number): number {
    return Math.round(value * 1_000_000) / 1_000_000;
  }
}

export class UnknownPricingError extends Error {
  readonly code = 'UNKNOWN_PRICING';

  constructor(provider: string, model: string) {
    super(
      `No pricing entry for ${provider}/${model}. Cost attribution refuses to ` +
      `default to zero, because silently understating spend makes every budget ` +
      `unreliable. Add the entry to the pricing registry.`,
    );
    this.name = 'UnknownPricingError';
  }
}
