import type { Metrics, Outcome, RunManifest } from './contracts.js'
export function markdownReport(input: { manifest: RunManifest; outcomes: readonly Outcome[]; metrics: Metrics }): string {
  const percent = (value: number | null) => value === null ? 'n/a' : `${(value * 100).toFixed(1)}%`
  return [
    '# Benchmark Report', '',
    `Adapter: ${input.manifest.adapterId} ${input.manifest.adapterVersion}`,
    `Target commit: ${input.manifest.targetCommit}`,
    `Scenario digest: ${input.manifest.scenarioDigest}`, '',
    '| Metric | Value |', '|---|---:|',
    `| Supported | ${input.metrics.supported}/${input.metrics.total} |`,
    `| Accuracy | ${percent(input.metrics.accuracy)} |`,
    `| True-positive rate | ${percent(input.metrics.truePositiveRate)} |`,
    `| False-positive rate | ${percent(input.metrics.falsePositiveRate)} |`,
    `| Unsupported rate | ${percent(input.metrics.unsupportedRate)} |`,
    `| Median latency | ${input.metrics.medianLatencyMs?.toFixed(2) ?? 'n/a'} ms |`,
    `| p95 latency | ${input.metrics.p95LatencyMs?.toFixed(2) ?? 'n/a'} ms |`, '',
    '## Raw outcomes', '',
    ...input.outcomes.map((outcome) => `- ${outcome.scenarioId}: ${outcome.observed}, correct=${outcome.correct}, supported=${outcome.supported}`),
  ].join('\n')
}
