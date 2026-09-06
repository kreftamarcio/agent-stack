#!/usr/bin/env tsx
/**
 * Eval runner.
 *
 * Executes a configuration against a versioned golden dataset and emits a
 * RunResult consumable by `eval:regression`.
 *
 * Deliberate constraints:
 *
 * - Scores are keyed by stable example id, never by array index. Per-example
 *   regression tracking depends on id stability.
 * - Deterministic scorers run first and short-circuit. A judge applied to a task
 *   that exact-match could score is wasted money plus added variance.
 * - Failures are recorded as score 0 with a reason, never dropped. Silently
 *   omitting failed examples inflates the mean of everything that survived.
 * - Concurrency is bounded. Unbounded fan-out against a rate-limited provider
 *   converts a throughput problem into a 429 storm.
 */

import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { dirname } from 'node:path';
import { parseArgs } from 'node:util';
import { randomUUID } from 'node:crypto';

interface GoldenCase {
  id: string;
  input: Record<string, unknown>;
  expected?: Record<string, unknown> | undefined;
  tags?: string[] | undefined;
}

interface CaseOutcome {
  id: string;
  score: number;
  scorer: string;
  tags: string[];
  latencyMs: number;
  /** Present only on failure. Retained so a zero is explainable. */
  failure?: { code: string; detail: string };
}

interface RunResult {
  runId: string;
  configId: string;
  datasetVersion: string;
  startedAt: string;
  scores: Record<string, number>;
  tags: Record<string, string[]>;
  summary: {
    n: number;
    mean: number;
    failures: number;
    byScorer: Record<string, { count: number; mean: number }>;
    bySlice: Record<string, { count: number; mean: number }>;
  };
}

/**
 * A scorer returns null when it does not apply to a case, letting the runner
 * fall through to the next one. This is what makes deterministic-first ordering
 * work without per-case configuration.
 */
interface Scorer {
  name: string;
  score(testCase: GoldenCase, output: unknown): number | null;
}

const exactMatch: Scorer = {
  name: 'exact-match',
  score(testCase, output) {
    if (!testCase.expected || output === null || typeof output !== 'object') return null;

    const actual = output as Record<string, unknown>;
    const keys = Object.keys(testCase.expected);
    if (keys.length === 0) return null;

    // Partial credit per field rather than all-or-nothing. A two-field answer
    // with one field right is genuinely better than one with both wrong, and
    // collapsing that to 0 throws away the signal the eval exists to capture.
    const matched = keys.filter((k) => {
      const e = testCase.expected![k];
      const a = actual[k];
      return typeof e === 'object' && e !== null
        ? JSON.stringify(e) === JSON.stringify(a)
        : e === a;
    }).length;

    return matched / keys.length;
  },
};

const numericTolerance: Scorer = {
  name: 'numeric-tolerance',
  score(testCase, output) {
    if (!testCase.expected || output === null || typeof output !== 'object') return null;

    const actual = output as Record<string, unknown>;
    const numericKeys = Object.keys(testCase.expected).filter(
      (k) => typeof testCase.expected![k] === 'number',
    );
    if (numericKeys.length === 0) return null;

    const scores = numericKeys.map((k) => {
      const expected = testCase.expected![k] as number;
      const got = actual[k];
      if (typeof got !== 'number') return 0;

      // Relative error, with an absolute floor so an expected value of 0 does
      // not produce a division by zero.
      const denominator = Math.max(Math.abs(expected), 1);
      return Math.max(0, 1 - Math.abs(got - expected) / denominator);
    });

    return scores.reduce((a, b) => a + b, 0) / scores.length;
  },
};

/** Deterministic scorers first, cheapest to most expensive. */
const SCORERS: readonly Scorer[] = [exactMatch, numericTolerance];

async function loadDataset(path: string): Promise<GoldenCase[]> {
  const raw = await readFile(path, 'utf8');

  const cases = raw
    .split('\n')
    .filter((line) => line.trim().length > 0)
    .map((line, index) => {
      const parsed = JSON.parse(line) as Partial<GoldenCase>;
      if (!parsed.id) {
        throw new Error(
          `${path}:${index + 1} is missing "id". Per-example regression tracking is ` +
            'keyed on id, so every case requires a stable one.',
        );
      }
      return { id: parsed.id, input: parsed.input ?? {}, expected: parsed.expected, tags: parsed.tags ?? [] };
    });

  const seen = new Set<string>();
  for (const c of cases) {
    if (seen.has(c.id)) {
      throw new Error(
        `${path}: duplicate case id "${c.id}". Scores are keyed by id, so a ` +
          'duplicate silently overwrites the earlier result.',
      );
    }
    seen.add(c.id);
  }

  return cases;
}

/**
 * Bounded-concurrency map. Preserves input order in the output.
 *
 * A plain Promise.all over the whole dataset fans out every request at once,
 * which against a rate-limited provider produces a 429 storm rather than
 * throughput.
 */
async function mapLimit<T, R>(
  items: readonly T[],
  limit: number,
  fn: (item: T, index: number) => Promise<R>,
): Promise<R[]> {
  const results = new Array<R>(items.length);
  let cursor = 0;

  const workers = Array.from({ length: Math.min(limit, items.length) }, async () => {
    for (;;) {
      const index = cursor++;
      if (index >= items.length) return;
      results[index] = await fn(items[index]!, index);
    }
  });

  await Promise.all(workers);
  return results;
}

/**
 * Placeholder execution boundary.
 *
 * Wiring this to the orchestrator requires live provider credentials, so it is
 * intentionally left as an explicit throw rather than a stub returning fake
 * output. A stub that returns plausible data would produce eval numbers that
 * look real and measure nothing, which is worse than an obvious failure.
 */
async function executeConfiguration(_configId: string, _testCase: GoldenCase): Promise<unknown> {
  throw new Error(
    'executeConfiguration is not wired to the orchestrator yet. Implement the ' +
      'provider-backed call here. This throws deliberately rather than returning ' +
      'stub output, because fabricated eval scores are worse than no scores.',
  );
}

function scoreCase(testCase: GoldenCase, output: unknown): { score: number; scorer: string } {
  for (const scorer of SCORERS) {
    const result = scorer.score(testCase, output);
    if (result !== null) return { score: result, scorer: scorer.name };
  }

  return { score: 0, scorer: 'none-applicable' };
}

function summarize(outcomes: readonly CaseOutcome[]): RunResult['summary'] {
  const n = outcomes.length;
  const mean = n > 0 ? outcomes.reduce((s, o) => s + o.score, 0) / n : 0;

  const byScorer: Record<string, { count: number; mean: number }> = {};
  for (const o of outcomes) {
    const entry = (byScorer[o.scorer] ??= { count: 0, mean: 0 });
    entry.mean = (entry.mean * entry.count + o.score) / (entry.count + 1);
    entry.count += 1;
  }

  // Slice means are the reason tags exist: an overall score can hold while a
  // business-critical slice collapses.
  const bySlice: Record<string, { count: number; mean: number }> = {};
  for (const o of outcomes) {
    for (const tag of o.tags) {
      const entry = (bySlice[tag] ??= { count: 0, mean: 0 });
      entry.mean = (entry.mean * entry.count + o.score) / (entry.count + 1);
      entry.count += 1;
    }
  }

  return {
    n,
    mean,
    failures: outcomes.filter((o) => o.failure !== undefined).length,
    byScorer,
    bySlice,
  };
}

async function main(): Promise<number> {
  const { values } = parseArgs({
    options: {
      dataset: { type: 'string', default: 'evals/golden/tickets.v3.jsonl' },
      'dataset-version': { type: 'string', default: 'v3' },
      config: { type: 'string', default: 'default' },
      output: { type: 'string', default: 'evals/results/candidate.json' },
      concurrency: { type: 'string', default: '4' },
    },
    allowPositionals: false,
  });

  const datasetPath = values.dataset as string;
  const configId = values.config as string;
  const outputPath = values.output as string;
  const concurrency = Math.max(1, Number(values.concurrency));

  let dataset: GoldenCase[];
  try {
    dataset = await loadDataset(datasetPath);
  } catch (error) {
    console.error(`Cannot load dataset "${datasetPath}": ${(error as Error).message}`);
    return 1;
  }

  if (dataset.length === 0) {
    console.error(`Dataset "${datasetPath}" is empty.`);
    return 1;
  }

  console.log(`Running ${dataset.length} case(s) with config "${configId}" (concurrency ${concurrency})`);

  const outcomes = await mapLimit(dataset, concurrency, async (testCase) => {
    const startedAt = performance.now();

    try {
      const output = await executeConfiguration(configId, testCase);
      const { score, scorer } = scoreCase(testCase, output);

      return {
        id: testCase.id,
        score,
        scorer,
        tags: testCase.tags ?? [],
        latencyMs: Math.round(performance.now() - startedAt),
      } satisfies CaseOutcome;
    } catch (error) {
      // Recorded as an explicit zero with a reason. Dropping failed cases would
      // inflate the mean of whatever happened to succeed.
      return {
        id: testCase.id,
        score: 0,
        scorer: 'failed',
        tags: testCase.tags ?? [],
        latencyMs: Math.round(performance.now() - startedAt),
        failure: {
          code: 'EXECUTION_ERROR',
          detail: error instanceof Error ? error.message : String(error),
        },
      } satisfies CaseOutcome;
    }
  });

  const summary = summarize(outcomes);

  const result: RunResult = {
    runId: randomUUID(),
    configId,
    datasetVersion: values['dataset-version'] as string,
    startedAt: new Date().toISOString(),
    scores: Object.fromEntries(outcomes.map((o) => [o.id, o.score])),
    tags: Object.fromEntries(outcomes.map((o) => [o.id, o.tags])),
    summary,
  };

  await mkdir(dirname(outputPath), { recursive: true });
  await writeFile(outputPath, JSON.stringify(result, null, 2), 'utf8');

  console.log('');
  console.log(`Mean score: ${summary.mean.toFixed(4)}`);
  console.log(`Failures:   ${summary.failures}/${summary.n}`);
  console.log('');

  const slices = Object.entries(summary.bySlice).sort((a, b) => a[1].mean - b[1].mean);
  if (slices.length > 0) {
    console.log('By slice (worst first):');
    for (const [tag, entry] of slices) {
      console.log(`  ${tag.padEnd(24)} ${entry.mean.toFixed(4)}  (n=${entry.count})`);
    }
    console.log('');
  }

  console.log(`Written to ${outputPath}`);

  // Every case failing means the harness is broken, not that quality is zero.
  // Reporting 0.0 as a legitimate score would let a broken runner masquerade as
  // a catastrophic regression.
  if (summary.failures === summary.n) {
    console.error('');
    console.error(
      'Every case failed to execute. This is a harness or credential problem, ' +
        'not a quality result. Not emitting a comparable score.',
    );
    return 1;
  }

  return 0;
}

main().then(
  (code) => process.exit(code),
  (error: unknown) => {
    console.error(error instanceof Error ? error.message : String(error));
    process.exit(1);
  },
);
