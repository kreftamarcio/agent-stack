#!/usr/bin/env tsx
/**
 * Statistical power check.
 *
 * Runs FIRST in CI, before any paid inference, and answers one question:
 * can this dataset detect the difference we care about at all?
 *
 * The alternative is spending money on a run that mathematically cannot answer
 * the question, then answering it anyway from noise. That is the single most
 * common way eval pipelines produce confident wrong conclusions.
 *
 * Paired-design sample size:
 *
 *     n ≈ ( (z_{α/2} + z_β)² · σ²_diff ) / d²
 *
 * Solved for d, this yields the minimum detectable effect at fixed n.
 */

import { readFile } from 'node:fs/promises';
import { appendFile } from 'node:fs/promises';
import { parseArgs } from 'node:util';

interface PowerArgs {
  dataset: string;
  /** Historical per-example score SD. Defaults to a conservative estimate. */
  stddev: number;
  alpha: number;
  power: number;
  /** Effect the caller intends to detect. Optional; enables a verdict. */
  target?: number;
  outputGithub: boolean;
}

/**
 * Two-sided normal quantile via Acklam's rational approximation.
 *
 * A lookup table for {0.05, 0.10, 0.20} would cover the common cases, but
 * silently mis-answering a non-standard alpha is worse than a few lines of
 * arithmetic. Absolute error is below 1.15e-9 across the domain, which is far
 * tighter than the uncertainty in the SD estimate feeding it.
 */
function normalQuantile(p: number): number {
  if (p <= 0 || p >= 1) {
    throw new RangeError(`normalQuantile requires 0 < p < 1, received ${p}`);
  }

  const a = [-3.969683028665376e1, 2.209460984245205e2, -2.759285104469687e2,
             1.383577518672690e2, -3.066479806614716e1, 2.506628277459239];
  const b = [-5.447609879822406e1, 1.615858368580409e2, -1.556989798598866e2,
             6.680131188771972e1, -1.328068155288572e1];
  const c = [-7.784894002430293e-3, -3.223964580411365e-1, -2.400758277161838,
             -2.549732539343734, 4.374664141464968, 2.938163982698783];
  const d = [7.784695709041462e-3, 3.224671290700398e-1, 2.445134137142996,
             3.754408661907416];

  const pLow = 0.02425;
  const pHigh = 1 - pLow;

  if (p < pLow) {
    const q = Math.sqrt(-2 * Math.log(p));
    return (((((c[0]! * q + c[1]!) * q + c[2]!) * q + c[3]!) * q + c[4]!) * q + c[5]!) /
           ((((d[0]! * q + d[1]!) * q + d[2]!) * q + d[3]!) * q + 1);
  }

  if (p > pHigh) {
    const q = Math.sqrt(-2 * Math.log(1 - p));
    return -(((((c[0]! * q + c[1]!) * q + c[2]!) * q + c[3]!) * q + c[4]!) * q + c[5]!) /
            ((((d[0]! * q + d[1]!) * q + d[2]!) * q + d[3]!) * q + 1);
  }

  const q = p - 0.5;
  const r = q * q;
  return (((((a[0]! * r + a[1]!) * r + a[2]!) * r + a[3]!) * r + a[4]!) * r + a[5]!) * q /
         (((((b[0]! * r + b[1]!) * r + b[2]!) * r + b[3]!) * r + b[4]!) * r + 1);
}

async function countExamples(path: string): Promise<number> {
  const raw = await readFile(path, 'utf8');
  return raw.split('\n').filter((line) => line.trim().length > 0).length;
}

function minimumDetectableEffect(n: number, sd: number, alpha: number, power: number): number {
  const zAlpha = normalQuantile(1 - alpha / 2);
  const zBeta = normalQuantile(power);
  return ((zAlpha + zBeta) * sd) / Math.sqrt(n);
}

function requiredSampleSize(d: number, sd: number, alpha: number, power: number): number {
  const zAlpha = normalQuantile(1 - alpha / 2);
  const zBeta = normalQuantile(power);
  return Math.ceil(((zAlpha + zBeta) ** 2 * sd ** 2) / d ** 2);
}

function parse(): PowerArgs {
  const { values } = parseArgs({
    options: {
      dataset: { type: 'string', default: 'evals/golden/tickets.v3.jsonl' },
      stddev: { type: 'string', default: '0.18' },
      alpha: { type: 'string', default: '0.05' },
      power: { type: 'string', default: '0.8' },
      target: { type: 'string' },
      'output-github': { type: 'boolean', default: false },
    },
    allowPositionals: false,
  });

  const numeric = (raw: string | undefined, name: string, fallback?: number): number => {
    if (raw === undefined) {
      if (fallback !== undefined) return fallback;
      throw new Error(`--${name} is required`);
    }
    const parsed = Number(raw);
    if (!Number.isFinite(parsed)) throw new Error(`--${name} must be numeric, got "${raw}"`);
    return parsed;
  };

  const args: PowerArgs = {
    dataset: values.dataset as string,
    stddev: numeric(values.stddev as string, 'stddev'),
    alpha: numeric(values.alpha as string, 'alpha'),
    power: numeric(values.power as string, 'power'),
    outputGithub: values['output-github'] as boolean,
  };

  if (values.target !== undefined) {
    args.target = numeric(values.target as string, 'target');
  }

  if (args.alpha <= 0 || args.alpha >= 1) throw new RangeError('--alpha must be in (0,1)');
  if (args.power <= 0 || args.power >= 1) throw new RangeError('--power must be in (0,1)');
  if (args.stddev <= 0) throw new RangeError('--stddev must be positive');

  return args;
}

async function main(): Promise<number> {
  const args = parse();

  let n: number;
  try {
    n = await countExamples(args.dataset);
  } catch (error) {
    console.error(`Cannot read dataset "${args.dataset}": ${(error as Error).message}`);
    console.error('Power analysis requires a dataset. Create one before running evals.');
    return 1;
  }

  if (n === 0) {
    console.error(`Dataset "${args.dataset}" is empty. Nothing to analyze.`);
    return 1;
  }

  const mde = minimumDetectableEffect(n, args.stddev, args.alpha, args.power);

  console.log('Statistical power analysis');
  console.log('==========================');
  console.log(`Dataset:                  ${args.dataset}`);
  console.log(`Examples (n):             ${n}`);
  console.log(`Assumed SD of diffs:      ${args.stddev}`);
  console.log(`Alpha / power:            ${args.alpha} / ${args.power}`);
  console.log('');
  console.log(`Minimum detectable effect: ${(mde * 100).toFixed(2)} percentage points`);
  console.log('');

  // A dataset this small cannot support a conclusion. Saying so is the point.
  if (n < 30) {
    console.warn(
      `WARNING: n=${n} has essentially no statistical power. This is a smoke ` +
      `test, not an eval. Treating its output as evidence invites conclusions ` +
      `it cannot support.`,
    );
  }

  let sufficient = true;

  if (args.target !== undefined) {
    const needed = requiredSampleSize(args.target, args.stddev, args.alpha, args.power);
    sufficient = mde <= args.target;

    console.log(`Target effect:            ${(args.target * 100).toFixed(2)} pp`);
    console.log(`Required n for target:    ${needed}`);
    console.log('');

    if (sufficient) {
      console.log(`PASS: dataset can resolve the target effect.`);
    } else {
      console.log(
        `INSUFFICIENT: this dataset resolves ${(mde * 100).toFixed(2)}pp but the ` +
        `target is ${(args.target * 100).toFixed(2)}pp. Add ${needed - n} examples, ` +
        `or accept coarser resolution. Running as-is cannot answer the question.`,
      );
    }
  }

  // Consumed by the evals workflow via the job output of the same name.
  if (args.outputGithub && process.env.GITHUB_OUTPUT) {
    await appendFile(
      process.env.GITHUB_OUTPUT,
      `sufficient=${sufficient}\nmde=${mde.toFixed(6)}\nn=${n}\n`,
    );
  }

  // Deliberately exit 0 even when underpowered. This check informs; it does not
  // block. Failing the build here would prevent the very runs that grow the
  // dataset toward adequacy.
  return 0;
}

main().then(
  (code) => process.exit(code),
  (error: unknown) => {
    console.error(error instanceof Error ? error.message : String(error));
    process.exit(1);
  },
);
