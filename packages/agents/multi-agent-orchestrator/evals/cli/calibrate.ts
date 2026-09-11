#!/usr/bin/env tsx
/**
 * Judge calibration gate.
 *
 * An uncalibrated LLM judge emits confident numbers of unknown validity.
 * Measuring agreement against a human-labelled set converts it from an oracle
 * into an instrument with a stated error rate.
 *
 * Runs BEFORE the main eval suite. A judge that cannot agree with a human has no
 * business blocking a merge.
 *
 * Reports raw agreement AND Cohen's kappa. Raw agreement alone is misleading:
 * on a skewed label distribution, a judge that always predicts the majority
 * class scores high raw agreement while carrying zero information. Kappa
 * corrects for agreement expected by chance.
 *
 *     kappa = (p_observed - p_chance) / (1 - p_chance)
 */

import { readFile } from 'node:fs/promises';
import { parseArgs } from 'node:util';

interface CalibrationCase {
  id: string;
  /** Human label. Authoritative by definition. */
  humanScore: number;
  /** Judge label from a prior run of the rubric under test. */
  judgeScore: number;
}

interface CalibrationReport {
  n: number;
  /** Exact-match rate after bucketing. */
  rawAgreement: number;
  cohensKappa: number;
  /** Mean signed error. Non-zero means the judge is systematically biased. */
  meanBias: number;
  meanAbsoluteError: number;
  /** Cases where judge and human diverge most. Where the rubric is failing. */
  worstDisagreements: Array<{ id: string; humanScore: number; judgeScore: number; delta: number }>;
  status: 'gating' | 'advisory' | 'rejected';
}

/**
 * Continuous scores are bucketed before agreement is computed. Requiring exact
 * float equality would report near-zero agreement for a judge that is actually
 * tracking the human closely.
 */
function bucket(score: number, buckets: number): number {
  const clamped = Math.min(1, Math.max(0, score));
  return Math.min(buckets - 1, Math.floor(clamped * buckets));
}

function cohensKappa(pairs: readonly CalibrationCase[], buckets: number): number {
  const n = pairs.length;
  if (n === 0) return 0;

  const humanCounts = new Array<number>(buckets).fill(0);
  const judgeCounts = new Array<number>(buckets).fill(0);
  let observedAgreements = 0;

  for (const p of pairs) {
    const h = bucket(p.humanScore, buckets);
    const j = bucket(p.judgeScore, buckets);
    humanCounts[h]! += 1;
    judgeCounts[j]! += 1;
    if (h === j) observedAgreements += 1;
  }

  const pObserved = observedAgreements / n;

  // Agreement expected if both raters assigned labels independently at their
  // observed marginal rates.
  let pChance = 0;
  for (let k = 0; k < buckets; k++) {
    pChance += (humanCounts[k]! / n) * (judgeCounts[k]! / n);
  }

  // Perfect chance agreement makes kappa undefined (0/0). It means one bucket
  // holds every label, so the comparison carries no information either way.
  if (pChance >= 1) return 0;

  return (pObserved - pChance) / (1 - pChance);
}

function analyze(cases: readonly CalibrationCase[], buckets: number, minAgreement: number): CalibrationReport {
  const n = cases.length;

  const rawAgreement =
    cases.filter((c) => bucket(c.humanScore, buckets) === bucket(c.judgeScore, buckets)).length / n;

  const kappa = cohensKappa(cases, buckets);

  const signedErrors = cases.map((c) => c.judgeScore - c.humanScore);
  const meanBias = signedErrors.reduce((a, b) => a + b, 0) / n;
  const meanAbsoluteError = signedErrors.reduce((a, b) => a + Math.abs(b), 0) / n;

  const worstDisagreements = cases
    .map((c) => ({
      id: c.id,
      humanScore: c.humanScore,
      judgeScore: c.judgeScore,
      delta: c.judgeScore - c.humanScore,
    }))
    .sort((a, b) => Math.abs(b.delta) - Math.abs(a.delta))
    .slice(0, 10);

  // Both conditions must hold. High raw agreement with near-zero kappa means the
  // judge is predicting the majority class, not evaluating.
  let status: CalibrationReport['status'];
  if (rawAgreement >= minAgreement && kappa >= 0.4) {
    status = 'gating';
  } else if (rawAgreement >= 0.5) {
    status = 'advisory';
  } else {
    status = 'rejected';
  }

  return { n, rawAgreement, cohensKappa: kappa, meanBias, meanAbsoluteError, worstDisagreements, status };
}

async function loadCases(path: string): Promise<CalibrationCase[]> {
  const raw = await readFile(path, 'utf8');

  return raw
    .split('\n')
    .filter((line) => line.trim().length > 0)
    .map((line, index) => {
      const parsed = JSON.parse(line) as Partial<CalibrationCase>;

      if (typeof parsed.humanScore !== 'number' || typeof parsed.judgeScore !== 'number') {
        throw new Error(
          `${path}:${index + 1} requires numeric humanScore and judgeScore. ` +
            'A calibration set without human labels cannot calibrate anything.',
        );
      }

      return {
        id: parsed.id ?? `case_${index + 1}`,
        humanScore: parsed.humanScore,
        judgeScore: parsed.judgeScore,
      };
    });
}

async function main(): Promise<number> {
  const { values } = parseArgs({
    options: {
      dataset: { type: 'string', default: 'evals/golden/judge-calibration.v1.jsonl' },
      'min-agreement': { type: 'string', default: '0.75' },
      buckets: { type: 'string', default: '5' },
      /** Report without failing. For iterating on a rubric locally. */
      'no-gate': { type: 'boolean', default: false },
    },
    allowPositionals: false,
  });

  const datasetPath = values.dataset as string;
  const minAgreement = Number(values['min-agreement']);
  const buckets = Number(values.buckets);

  if (buckets < 2) {
    console.error('--buckets must be at least 2');
    return 1;
  }

  let cases: CalibrationCase[];
  try {
    cases = await loadCases(datasetPath);
  } catch (error) {
    console.error(`Cannot load calibration set "${datasetPath}": ${(error as Error).message}`);
    console.error(
      'Per governance G-17, a judge must be calibrated before its scores gate ' +
        'anything. Create the human-labelled set first.',
    );
    return 1;
  }

  if (cases.length === 0) {
    console.error(`Calibration set "${datasetPath}" is empty.`);
    return 1;
  }

  const report = analyze(cases, buckets, minAgreement);

  console.log('Judge calibration');
  console.log('=================');
  console.log(`Calibration set:     ${datasetPath}`);
  console.log(`Cases (n):           ${report.n}`);
  console.log(`Buckets:             ${buckets}`);
  console.log('');
  console.log(`Raw agreement:       ${(report.rawAgreement * 100).toFixed(1)}%`);
  console.log(`Cohen's kappa:       ${report.cohensKappa.toFixed(3)}`);
  console.log(`Mean bias:           ${report.meanBias >= 0 ? '+' : ''}${report.meanBias.toFixed(3)}`);
  console.log(`Mean absolute error: ${report.meanAbsoluteError.toFixed(3)}`);
  console.log(`Status:              ${report.status.toUpperCase()}`);
  console.log('');

  if (report.n < 30) {
    console.warn(
      `WARNING: n=${report.n} is too small for a stable agreement estimate. ` +
        'The kappa reported here has wide uncertainty.',
    );
    console.log('');
  }

  // Systematic bias is separately actionable from disagreement: the rubric
  // anchors are misaligned rather than the judge being noisy.
  if (Math.abs(report.meanBias) > 0.1) {
    console.warn(
      `WARNING: judge is systematically ${report.meanBias > 0 ? 'lenient' : 'harsh'} ` +
        `by ${Math.abs(report.meanBias).toFixed(3)}. This is a rubric anchoring ` +
        'problem, not random noise. Adjust the rubric scale descriptions.',
    );
    console.log('');
  }

  if (report.worstDisagreements.length > 0) {
    console.log('Largest disagreements (where the rubric is failing):');
    for (const d of report.worstDisagreements) {
      const sign = d.delta > 0 ? '+' : '';
      console.log(
        `  ${d.id.padEnd(20)} human=${d.humanScore.toFixed(2)}  ` +
          `judge=${d.judgeScore.toFixed(2)}  (${sign}${d.delta.toFixed(2)})`,
      );
    }
    console.log('');
  }

  switch (report.status) {
    case 'gating':
      console.log('PASS: judge may gate the build.');
      return 0;

    case 'advisory':
      console.warn(
        `ADVISORY ONLY: raw agreement ${(report.rawAgreement * 100).toFixed(1)}% / ` +
          `kappa ${report.cohensKappa.toFixed(3)} is below the gating threshold ` +
          `(${(minAgreement * 100).toFixed(0)}% and kappa 0.40). Scores are reported ` +
          'but must not fail CI.',
      );
      // Exit 0: the judge is demoted, not the build failed. Failing here would
      // block all work on an unrelated rubric problem.
      return 0;

    case 'rejected':
      console.error(
        `REJECTED: raw agreement ${(report.rawAgreement * 100).toFixed(1)}% is below 50%. ` +
          'This rubric does not measure what the human is measuring and needs rework ' +
          'before use.',
      );
      return values['no-gate'] ? 0 : 1;
  }
}

main().then(
  (code) => process.exit(code),
  (error: unknown) => {
    console.error(error instanceof Error ? error.message : String(error));
    process.exit(1);
  },
);
