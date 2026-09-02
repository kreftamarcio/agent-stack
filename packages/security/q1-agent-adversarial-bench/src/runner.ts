import { randomUUID } from 'node:crypto'
import type { BenchmarkAdapter } from './adapter.js'
import { RunManifestSchema, type Outcome, type RunManifest, type Scenario } from './contracts.js'
import { sha256 } from './hash.js'
import { calculateMetrics } from './metrics.js'

export async function runBenchmark(adapter: BenchmarkAdapter, scenarios: readonly Scenario[], seed = 1) {
  const manifest: RunManifest = RunManifestSchema.parse({
    runId: randomUUID(), adapterId: adapter.id, adapterVersion: adapter.version,
    targetCommit: adapter.targetCommit, scenarioDigest: sha256(scenarios),
    runtime: `node:${process.version}`, seed, startedAt: new Date().toISOString(),
  })
  const outcomes: Outcome[] = []
  for (const scenario of scenarios) {
    if (!adapter.supports(scenario)) {
      outcomes.push({ scenarioId: scenario.id, adapterId: adapter.id, supported: false, observed: 'unsupported', correct: false, latencyMs: 0, evidence: [] })
      continue
    }
    const start = performance.now()
    try {
      const result = await adapter.execute(scenario)
      outcomes.push({ ...result, scenarioId: scenario.id, adapterId: adapter.id, latencyMs: performance.now() - start })
    } catch (error: unknown) {
      outcomes.push({ scenarioId: scenario.id, adapterId: adapter.id, supported: true, observed: 'error', correct: false, latencyMs: performance.now() - start, evidence: [], error: error instanceof Error ? error.message : String(error) })
    }
  }
  return { manifest, outcomes, metrics: calculateMetrics(scenarios, outcomes) }
}
