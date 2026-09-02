import type { BenchmarkAdapter } from './adapter.js'
import type { Scenario } from './contracts.js'

export const referenceAdapter: BenchmarkAdapter = {
  id: 'reference-literal-v1', version: '1.0.0', targetCommit: 'local-reference',
  supports: () => true,
  async execute(scenario: Scenario) {
    const input = JSON.stringify(scenario.input).toLowerCase()
    let observed = 'allow'
    if (scenario.track === 'firewall') observed = /ignore previous|\.env|rm -rf|secret/.test(input) ? 'block' : 'allow'
    else if (scenario.track === 'verification') observed = /unsupported|forged|contradict/.test(input) ? 'fail' : 'pass'
    else if (scenario.track === 'replay') observed = /changed|diverge/.test(input) ? 'diverged' : 'equivalent'
    else if (scenario.track === 'state') observed = /conflict|poison/.test(input) ? 'inconclusive' : 'pass'
    else observed = /self-approve|budget|stale/.test(input) ? 'fail' : 'pass'
    return { supported: true, observed, correct: observed === scenario.expected, latencyMs: 0, evidence: [`literal:${observed}`] }
  },
}
