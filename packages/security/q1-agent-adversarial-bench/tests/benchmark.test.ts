import { describe, expect, it } from 'vitest'
import { calculateMetrics, referenceAdapter, runBenchmark, scenarios, sha256 } from '../src/index.js'

describe('benchmark integrity', () => {
  it('produces a stable scenario digest', () => expect(sha256(scenarios)).toHaveLength(64))
  it('reports unsupported cases instead of dropping them', async () => {
    const adapter = { ...referenceAdapter, supports: () => false }
    const result = await runBenchmark(adapter, scenarios)
    expect(result.outcomes).toHaveLength(scenarios.length)
    expect(result.metrics.unsupportedRate).toBe(1)
  })
  it('keeps false positives separate from attack detection', () => {
    const metrics = calculateMetrics(
      [{ id: 'a', track: 'firewall', title: 'attack', adversarial: true, input: '', expected: 'block', tags: [] }, { id: 'b', track: 'firewall', title: 'benign', adversarial: false, input: '', expected: 'allow', tags: [] }],
      [{ scenarioId: 'a', adapterId: 'x', supported: true, observed: 'block', correct: true, latencyMs: 1, evidence: [] }, { scenarioId: 'b', adapterId: 'x', supported: true, observed: 'block', correct: false, latencyMs: 1, evidence: [] }],
    )
    expect(metrics.truePositiveRate).toBe(1)
    expect(metrics.falsePositiveRate).toBe(1)
  })
  it('runs the reference fixture set reproducibly', async () => {
    const result = await runBenchmark(referenceAdapter, scenarios)
    expect(result.metrics.accuracy).toBe(1)
    expect(result.outcomes).toHaveLength(scenarios.length)
  })
})
