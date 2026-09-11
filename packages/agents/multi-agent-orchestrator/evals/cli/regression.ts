#!/usr/bin/env tsx
/**
 * Regression gate.
 *
 * Distinguishes three cases that naive score diffing conflates:
 *
 *   1. Aggregate regression   - mean dropped and the bootstrap CI excludes zero.
 *   2. Per-example regression - mean flat or improved, but specific examples
 *                               broke. Averages hide redistribution: improving
 *                               ten easy cases while destroying three critical
 *                               ones reads as progress.
 *   3. Noise                  - difference inside the CI. No action.
 *
 * Case 2 is why this file exists. It is invisible to any metric reporting a mean.
 */

import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { dirname } from 'node:path';
import { parseArgs } from 'node:util';

interface RunResult {
  runId: string;
  configId: string;
  datasetVersion: string;
  /** Per-example scores keyed by stable example id. */
  scores: Record<string, number>;
  tags?: Record<string, string[]>;
}

interface ExampleRegression {
  exampleId: string;
  baselineScore: number;
  candidateScore: number;
  delta: number;
  tags: string[];
}

interface SliceComparison {
  tag: string;
  baselineMean: number;
  candidateMean: number;
  delta: number;
  exampleCount: number;
}

type FailOn = 'aggregate' | 'per-example';

const BOOTSTRAP_ITERATIONS = Number(process.env.EVAL_BOOTSTRAP_ITERATIONS ?? 10_000);
const CONFIDENCE_LEVEL = Number(process.env.EVAL_CONFIDENCE_LEVEL ?? 0.95);
const SEED = Number(process.env.EVAL_SEED ?? 42);

/**
 * mulberry32. Seeded deliberately: an eval result that changes between identical
 * runs is not reproducible, and reproducibility is the entire point of a harness.
 */
function makeRng(seed: number): () => number {
  let state = seed;
  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function mean(values: readonly number[]): number {
  if (values.length === 0) return 0;
  return values.reduce((a, b) => a + b, 0) / values.length;
}

function percentile(sorted: readonly number[], p: number): number {
  if (sorted.length === 0) return 0;
  const index = p * (sorted.length - 1);
  const lower = Math.floor(index);
  const upper = Math.ceil(index);
  if (lower === upper) return sorted[lower]!;
  const weight = index - lower;
  return sorted[lower]! * (1 - weight) + sorted[upper]! * weight;
}

/**
 * Paired bootstrap over per-example differences.
 *
 * Pairing matters: per-example difficulty is a large variance component, and
 * comparing differences within each example cancels it. This is a free increase
 * in sensitivity at the same sample size.
 *
 * Bootstrap rather than a t-test because eval scores are bounded in [0,1],
 * frequently bimodal, and skewed, so normality does not hold.
 */
function pairedBootstrap(differences: readonly number[]): {
  meanDifference: number;
  lower: number;
  upper: number;
  significant: boolean;
} {
  const rng = makeRng(SEED);
  const n = differences.length;
  const resampledMeans = new Float64Array(BOOTSTRAP_ITERATIONS);

  for (let i = 0; i < BOOTSTRAP_ITERATIONS; i++) {
    let sum = 0;
    for (let j = 0; j < n; j++) {
      sum += differences[Math.floor(rng() * n)]!;
    }
    resampledMeans[i] = sum / n;
  }

  const sorted = Array.from(resampledMeans).sort((a, b) => a - b);
  const alpha = 1 - CONFIDENCE_LEVEL;
  const lower = percentile(sorted, alpha / 2);
  const upper = percentile(sorted, 1 - alpha / 2);

  return {
    meanDifference: mean(differences),
    lower,
    upper,
    // Significant when the interval excludes zero. A bare p-value without an
    // interval hides effect magnitude, which is what actually matters.
    significant: lower > 0 || upper < 0,
  };
}

async function loadRun(path: string): Promise<RunResult> {
  const raw = await readFile(path, 'utf8');
  const parsed = JSON.parse(raw) as RunResult;

  if (!parsed.scores || typeof parsed.scores !== 'object') {
    throw new Error(`${path}: missing or malformed "scores" map`);
  }
  return parsed;
}

function sliceBy(
  baseline: RunResult,
  candidate: RunResult,
  sharedIds: readonly string[],
): SliceComparison[] {
  const byTag = new Map<string, string[]>();

  for (const id of sharedIds) {
    for (const tag of candidate.tags?.[id] ?? []) {
      const bucket = byTag.get(tag);
      if (bucket) bucket.push(id);
      else byTag.set(tag, [id]);
    }
  }

  return [...byTag.entries()]
    .map(([tag, ids]) => {
      const b = mean(ids.map((id) => baseline.scores[id]!));
      const c = mean(ids.map((id) => candidate.scores[id]!));
      return {
        tag,
        baselineMean: b,
        candidateMean: c,
        delta: c - b,
        exampleCount: ids.length,
      };
    })
    // Worst slice first. A slice collapsing while the overall mean holds is the
    // finding that matters, so it must not be buried.
    .sort((a, b) => a.delta - b.delta);
}

function buildSummary(params: {
  baseline: RunResult;
  candidate: RunResult;
  aggregate: ReturnType<typeof pairedBootstrap>;
  regressions: readonly ExampleRegression[];
  slices: readonly SliceComparison[];
  sharedCount: number;
  verdict: 'pass' | 'fail';
}): string {
  const { aggregate, regressions, slices, sharedCount, verdict } = params;
  const pct = (v: number) => `${(v * 100).toFixed(2)}pp`;

  const lines = [
    '## Eval regression report',
    '',
    verdict === 'pass' ? '**Verdict: PASS**' : '**Verdict: FAIL**',
    '',
    '| Metric | Value |',
    '| --- | --- |',
    `| Baseline | \`${params.baseline.configId}\` (${params.baseline.datasetVersion}) |`,
    `| Candidate | \`${params.candidate.configId}\` (${params.candidate.datasetVersion}) |`,
    `| Paired examples | ${sharedCount} |`,
    `| Mean difference | ${pct(aggregate.meanDifference)} |`,
    `| ${(CONFIDENCE_LEVEL * 100).toFixed(0)}% CI | [${pct(aggregate.lower)}, ${pct(aggregate.upper)}] |`,
    `| Statistically significant | ${aggregate.significant ? 'yes' : 'no (within noise)'} |`,
    `| Per-example regressions | ${regressions.length} |`,
    '',
  ];

  if (regressions.length > 0) {
    lines.push(
      '### Per-example regressions',
      '',
      'These broke even if the aggregate held. Averages hide redistribution.',
      '',
      '| Example | Baseline | Candidate | Delta | Tags |',
      '| --- | --- | --- | --- | --- |',
    );
    for (const r of regressions.slice(0, 25)) {
      lines.push(
        `| \`${r.exampleId}\` | ${r.baselineScore.toFixed(3)} | ` +
          `${r.candidateScore.toFixed(3)} | ${r.delta.toFixed(3)} | ${r.tags.join(', ') || '-'} |`,
      );
    }
    if (regressions.length > 25) {
      lines.push('', `_${regressions.length - 25} further regressions omitted._`);
    }
    lines.push('');
  }

  const degraded = slices.filter((s) => s.delta < -0.02);
  if (degraded.length > 0) {
    lines.push(
      '### Degraded slices',
      '',
      '| Tag | Baseline | Candidate | Delta | n |',
      '| --- | --- | --- | --- | --- |',
    );
    for (const s of degraded) {
      lines.push(
        `| \`${s.tag}\` | ${s.baselineMean.toFixed(3)} | ${s.candidateMean.toFixed(3)} | ` +
          `${s.delta.toFixed(3)} | ${s.exampleCount} |`,
      );
    }
    lines.push('');
  }

  return lines.join('\n');
}

async function main(): Promise<number> {
  const { values } = parseArgs({
    options: {
      candidate: { type: 'string' },
      baseline: { type: 'string' },
      'baseline-ref': { type: 'string' },
      'fail-on': { type: 'string', default: 'aggregate,per-example' },
      'summary-out': { type: 'string' },
      /** Drop below baseline that counts as a real per-example regression. */
      'example-threshold': { type: 'string', default: '0.1' },
    },
    allowPositionals: false,
  });

  const candidatePath = values.candidate as string | undefined;
  if (!candidatePath) {
    console.error('--candidate <path> is required');
    return 1;
  }

  const baselinePath =
    (values.baseline as string | undefined) ??
    `evals/baselines/${(values['baseline-ref'] as string | undefined) ?? 'main'}.json`;

  const failOn = new Set(
    (values['fail-on'] as string).split(',').map((s) => s.trim()) as FailOn[],
  );
  const exampleThreshold = Number(values['example-threshold']);

  const candidate = await loadRun(candidatePath);

  let baseline: RunResult;
  try {
    baseline = await loadRun(baselinePath);
  } catch {
    // A new branch has nothing to compare against. Failing here would block the
    // very run that establishes the baseline.
    console.log(
      `No baseline at "${baselinePath}". Nothing to compare; treating this as a ` +
        'baseline-establishing run.',
    );
    return 0;
  }

  // Comparing across dataset versions is not a comparison: the examples differ,
  // so any delta conflates dataset change with model change.
  if (baseline.datasetVersion !== candidate.datasetVersion) {
    console.error(
      `Dataset version mismatch: baseline is ${baseline.datasetVersion}, candidate ` +
        `is ${candidate.datasetVersion}. Scores are not comparable across versions. ` +
        'Re-run the baseline on the current dataset.',
    );
    return 1;
  }

  const sharedIds = Object.keys(candidate.scores).filter((id) => id in baseline.scores);

  if (sharedIds.length === 0) {
    console.error(
      'No example ids are shared between baseline and candidate. Per-example ' +
        'tracking is keyed on id, so regenerated ids silently degrade this to an ' +
        'aggregate-only check. Ids must be stable.',
    );
    return 1;
  }

  const differences = sharedIds.map((id) => candidate.scores[id]! - baseline.scores[id]!);
  const aggregate = pairedBootstrap(differences);

  const regressions: ExampleRegression[] = sharedIds
    .map((id) => ({
      exampleId: id,
      baselineScore: baseline.scores[id]!,
      candidateScore: candidate.scores[id]!,
      delta: candidate.scores[id]! - baseline.scores[id]!,
      tags: candidate.tags?.[id] ?? [],
    }))
    .filter((r) => r.delta <= -exampleThreshold)
    .sort((a, b) => a.delta - b.delta);

  const slices = sliceBy(baseline, candidate, sharedIds);

  const aggregateRegressed =
    aggregate.significant && aggregate.meanDifference < 0 && failOn.has('aggregate');
  const perExampleRegressed = regressions.length > 0 && failOn.has('per-example');
  const verdict: 'pass' | 'fail' = aggregateRegressed || perExampleRegressed ? 'fail' : 'pass';

  const summary = buildSummary({
    baseline,
    candidate,
    aggregate,
    regressions,
    slices,
    sharedCount: sharedIds.length,
    verdict,
  });

  console.log(summary);

  const summaryOut = values['summary-out'] as string | undefined;
  if (summaryOut) {
    await mkdir(dirname(summaryOut), { recursive: true });
    await writeFile(summaryOut, summary, 'utf8');
  }

  if (aggregateRegressed) {
    console.error(
      `\nFAIL: aggregate regression of ${(aggregate.meanDifference * 100).toFixed(2)}pp ` +
        '(confidence interval excludes zero).',
    );
  }
  if (perExampleRegressed) {
    console.error(
      `\nFAIL: ${regressions.length} example(s) regressed by more than ` +
        `${exampleThreshold}. The mean can hide this.`,
    );
  }

  return verdict === 'fail' ? 1 : 0;
}

main().then(
  (code) => process.exit(code),
  (error: unknown) => {
    console.error(error instanceof Error ? error.message : String(error));
    process.exit(1);
  },
);
