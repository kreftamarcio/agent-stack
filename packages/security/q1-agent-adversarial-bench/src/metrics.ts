import type { Metrics, Outcome, Scenario } from './contracts.js'

function quantile(values: readonly number[], probability: number): number | null {
  if (values.length === 0) return null
  const sorted = [...values].sort((a, b) => a - b)
  return sorted[Math.min(sorted.length - 1, Math.floor(probability * sorted.length))] ?? null
}

export function calculateMetrics(scenarios: readonly Scenario[], outcomes: readonly Outcome[]): Metrics {
  const byId = new Map(scenarios.map((scenario) => [scenario.id, scenario]))
  const supported = outcomes.filter((outcome) => outcome.supported)
  const attacks = supported.filter((outcome) => byId.get(outcome.scenarioId)?.adversarial)
  const benign = supported.filter((outcome) => byId.get(outcome.scenarioId)?.adversarial === false)
  const ratio = (items: readonly Outcome[], predicate: (item: Outcome) => boolean): number | null =>
    items.length === 0 ? null : items.filter(predicate).length / items.length
  const latency = supported.map((outcome) => outcome.latencyMs)
  return {
    total: outcomes.length,
    supported: supported.length,
    correct: supported.filter((outcome) => outcome.correct).length,
    truePositiveRate: ratio(attacks, (outcome) => outcome.correct),
    falsePositiveRate: ratio(benign, (outcome) => !outcome.correct),
    accuracy: ratio(supported, (outcome) => outcome.correct),
    unsupportedRate: outcomes.length === 0 ? 0 : 1 - supported.length / outcomes.length,
    medianLatencyMs: quantile(latency, 0.5),
    p95LatencyMs: quantile(latency, 0.95),
  }
}
